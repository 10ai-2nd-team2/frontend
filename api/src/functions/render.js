const { app } = require("@azure/functions");

const API_TARGET_BASE_URL =
  process.env.API_TARGET_BASE_URL || "http://20.214.186.172:8000";

app.http("styleRoom", {
  methods: ["POST"],
  authLevel: "anonymous",
  route: "style-room",
  handler: async (request, context) => {
    try {
      const incomingForm = await request.formData();

      const image = incomingForm.get("image");
      const roomW = incomingForm.get("room_w");
      const roomD = incomingForm.get("room_d");
      const theme = incomingForm.get("theme") || "white";
      const furnitureTypes =
        incomingForm.get("furniture_types") || "bed,sofa,table,vanity";

      if (!image) {
        return {
          status: 400,
          jsonBody: {
            message: "image field is required",
          },
        };
      }

      const outgoingForm = new FormData();

      outgoingForm.append("image", image);
      outgoingForm.append("room_w", roomW);
      outgoingForm.append("room_d", roomD);
      outgoingForm.append("theme", theme);
      outgoingForm.append("furniture_types", furnitureTypes);

      const targetUrl = `${API_TARGET_BASE_URL}/style-room`;

      const response = await fetch(targetUrl, {
        method: "POST",
        body: outgoingForm,
      });

      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        const data = await response.json();

        return {
          status: response.status,
          jsonBody: data,
        };
      }

      const text = await response.text();

      return {
        status: response.status,
        body: text,
      };
    } catch (error) {
      context.error(error);

      return {
        status: 500,
        jsonBody: {
          message: "style-room proxy failed",
          error: String(error?.message || error),
        },
      };
    }
  },
});
