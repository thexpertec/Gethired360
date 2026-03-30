import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const API_BASE = process.env.API_BASE || "/api";

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

import adminRoutes from "./api-server/src/routes/admin";
import candidateRoutes from "./api-server/src/routes/candidates";
import jobRoutes from "./api-server/src/routes/jobs";
import chatRoutes from "./api-server/src/routes/chat";
import employerRoutes from "./api-server/src/routes/employers";

app.use(`${API_BASE}/admin`, adminRoutes);
app.use(`${API_BASE}/candidates`, candidateRoutes);
app.use(`${API_BASE}/jobs`, jobRoutes);
app.use(`${API_BASE}/chat`, chatRoutes);
app.use(`${API_BASE}/employers`, employerRoutes);

app.use("/admin", express.static(path.join(__dirname, "admin-dashboard")));
app.get("/admin/*", (_req, res) => {
  res.sendFile(path.join(__dirname, "admin-dashboard", "index.html"));
});

app.use("/", express.static(path.join(__dirname, "candidate-portal")));
app.get("/*", (_req, res) => {
  res.sendFile(path.join(__dirname, "candidate-portal", "index.html"));
});

app.listen(PORT, () => {
  console.log(`GetHired360 server running on port ${PORT}`);
  console.log(`  Candidate Portal: http://localhost:${PORT}/`);
  console.log(`  Admin Dashboard:  http://localhost:${PORT}/admin/`);
  console.log(`  API:              http://localhost:${PORT}${API_BASE}/`);
});
