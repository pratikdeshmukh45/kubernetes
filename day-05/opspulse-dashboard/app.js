const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;
const BACKEND_URL =
  process.env.BACKEND_URL || "http://opspulse-service";

app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

app.get("/api/services", async (req, res) => {
  try {
    const response = await fetch(
      `${BACKEND_URL}/api/services`
    );

    if (!response.ok) {
      return res.status(502).json({
        error: "Backend service returned an error",
        backendStatus: response.status
      });
    }

    const data = await response.json();

    res.json(data);

  } catch (error) {
    console.error("Backend request failed:", error.message);

    res.status(502).json({
      error: "Unable to connect to Flask backend"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`OpsPulse Dashboard listening on port ${PORT}`);
});
