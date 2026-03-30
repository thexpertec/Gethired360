const path = require("path");
const express = require("express");

const PORT = process.env.PORT || 8080;

const apiApp = require("./index.cjs");

const app = apiApp.default || apiApp;

app.use("/admin", express.static(path.join(__dirname, "..", "public", "admin")));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/admin/*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "admin", "index.html"));
});

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) return;
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

if (!app._hostingerListening) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GetHired360 production server running on port ${PORT}`);
  });
  app._hostingerListening = true;
}
