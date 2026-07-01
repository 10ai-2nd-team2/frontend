const { app } = require("@azure/functions");

function jsonError(status, message) {
  return {
    status,
    jsonBody: {
      detail: message,
    },
  };
}

function normalizeBaseUrl(value) {
  return String(value || "").replace(/\/+$/, "");
}

app.http("render", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "render",
  handler: async (request, context) => {
    const apiBaseUrl = normalizeBaseUrl(process.env.API_TARGET_BASE_URL);

    if (!apiBaseUrl) {
      return jsonError(
        500,
        "API_TARGET_BASE_URL is not configured."
      );
    }

    let incomingForm;

    try {
      incomingForm = await request.formData();
    } catch (error) {
      context.error("multipart formData parse failed", error);
      return jsonError(400, "Failed to parse multipart/form-data request.");
    }

    const roomImage = incomingForm.get("room_image");
    const requestJson = incomingForm.get("request");

    if (!roomImage) {
      return jsonError(400, "room_image file is required.");
    }

    if (!requestJson) {
      return jsonError(400, "request JSON field is required.");
    }

    const outboundForm = new FormData();
    outboundForm.append("room_image", roomImage, roomImage.name || "room.png");
    outboundForm.append("request", requestJson);

    let upstreamResponse;

    try {
      upstreamResponse = await fetch(`${apiBaseUrl}/render`, {
        method: "POST",
        body: outboundForm,
      });
    } catch (error) {
      context.error("FastAPI proxy request failed", error);
      return jsonError(
        502,
        `Failed to connect to FastAPI server: ${error.message}`
      );
    }

    const contentType = upstreamResponse.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await upstreamResponse.json();
      return {
        status: upstreamResponse.status,
        jsonBody: body,
      };
    }

    const body = await upstreamResponse.text();

    return {
      status: upstreamResponse.status,
      headers: {
        "content-type": contentType || "text/plain; charset=utf-8",
      },
      body,
    };
  },
});
