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

app.http("style-room", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "style-room",
  handler: async (request, context) => {
    const apiBaseUrl = normalizeBaseUrl(
      process.env.API_TARGET_BASE_URL || "http://20.214.186.172:8000"
    );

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

    const roomImage = incomingForm.get("image");
    const roomWidth = incomingForm.get("room_w");
    const roomDepth = incomingForm.get("room_d");
    const theme = incomingForm.get("theme");
    const brand = incomingForm.get("brand");
    const furnitureTypes = incomingForm.get("furniture_types");

    if (!roomImage) {
      return jsonError(400, "image file is required.");
    }

    if (!roomWidth) {
      return jsonError(400, "room_w field is required.");
    }

    if (!roomDepth) {
      return jsonError(400, "room_d field is required.");
    }

    const outboundForm = new FormData();
    outboundForm.append("image", roomImage, roomImage.name || "room.png");
    outboundForm.append("room_w", roomWidth);
    outboundForm.append("room_d", roomDepth);

    if (theme) {
      outboundForm.append("theme", theme);
    }

    if (brand) {
      outboundForm.append("brand", brand);
    }

    if (furnitureTypes) {
      outboundForm.append("furniture_types", furnitureTypes);
    }

    let upstreamResponse;

    try {
      upstreamResponse = await fetch(`${apiBaseUrl}/style-room`, {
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
