const { app } = require("@azure/functions");

function jsonError(status, message, extra = {}) {
  return {
    status,
    jsonBody: {
      detail: message,
      ...extra,
    },
  };
}

function normalizeBaseUrl(value) {
  return String(value || "").trim().replace(/\/+$/, "");
}

function getTextFromBody(body) {
  if (!body) {
    return "";
  }

  if (typeof body === "string") {
    return body.trim();
  }

  if (typeof body === "object") {
    return String(body.text || body.reason || body.message || "").trim();
  }

  return "";
}

function buildAzureSsml(text, voiceName) {
  const safeText = String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return `<speak version='1.0' xml:lang='ko-KR'><voice xml:lang='ko-KR' xml:gender='Female' name='${voiceName}'>${safeText}</voice></speak>`;
}

async function proxyUpstreamTts({ baseUrl, paths, text, context }) {
  let lastError = null;

  for (const path of paths) {
    const targetUrl = `${baseUrl}${path}`;
    let response;

    try {
      response = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      });
    } catch (error) {
      context.warn(`Upstream TTS proxy failed for ${targetUrl}`, error);
      lastError = error;
      continue;
    }

    if (!response.ok) {
      const detail = await response.text();
      lastError = new Error(detail || `Upstream TTS request failed: ${response.status}`);
      continue;
    }

    const contentType = response.headers.get("content-type") || "";
    const audioBuffer = Buffer.from(await response.arrayBuffer());

    return {
      status: 200,
      headers: {
        "content-type": contentType || "audio/mpeg",
        "cache-control": "no-store",
      },
      body: audioBuffer,
    };
  }

  if (lastError) {
    context.warn(
      "Upstream TTS failed. Falling back to Azure Speech settings if configured.",
      lastError,
    );
  }

  return null;
}

app.http("tts", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "tts",
  handler: async (request, context) => {
    let parsedBody;

    try {
      parsedBody = await request.json();
    } catch {
      try {
        parsedBody = await request.text();
      } catch {
        parsedBody = "";
      }
    }

    const text = getTextFromBody(parsedBody);

    if (!text) {
      return jsonError(400, "text field is required.");
    }

    const apiBaseUrl = normalizeBaseUrl(process.env.API_TARGET_BASE_URL);
    const configuredTtsPath = String(process.env.API_TARGET_TTS_PATH || "").trim();

    if (apiBaseUrl) {
      const proxied = await proxyUpstreamTts({
        baseUrl: apiBaseUrl,
        paths: configuredTtsPath
          ? [configuredTtsPath.startsWith("/") ? configuredTtsPath : `/${configuredTtsPath}`]
          : ["/tts", "/api/tts"],
        text,
        context,
      });

      if (proxied) {
        return proxied;
      }
    }

    const speechKey = String(process.env.AZURE_SPEECH_KEY || "").trim();
    const speechRegion = String(
      process.env.AZURE_SPEECH_REGION || "koreacentral",
    ).trim();
    const speechVoice = String(
      process.env.AZURE_SPEECH_VOICE || "ko-KR-SunHiNeural",
    ).trim();

    if (!speechKey) {
      return jsonError(
        500,
        "TTS is not configured. Set API_TARGET_BASE_URL + API_TARGET_TTS_PATH or Azure Speech settings.",
      );
    }

    const endpoint = `https://${speechRegion}.tts.speech.microsoft.com/cognitiveservices/v1`;

    let response;

    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": speechKey,
          "Content-Type": "application/ssml+xml",
          "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3",
          "User-Agent": "chewojwo-holmes-api",
        },
        body: buildAzureSsml(text, speechVoice),
      });
    } catch (error) {
      context.error("Azure Speech request failed", error);
      return jsonError(502, `Failed to connect to Azure Speech: ${error.message}`);
    }

    if (!response.ok) {
      const detail = await response.text();
      return jsonError(
        response.status,
        detail || "Azure Speech synthesis failed.",
      );
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());

    return {
      status: 200,
      headers: {
        "content-type": response.headers.get("content-type") || "audio/mpeg",
        "cache-control": "no-store",
      },
      body: audioBuffer,
    };
  },
});
