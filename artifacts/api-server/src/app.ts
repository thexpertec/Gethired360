import express, { type Express, type Request } from "express";
import cors from "cors";
import router from "./routes";
import seoRouter from "./routes/seo";
import { backfillJobSlugs } from "./lib/jobSlug";

backfillJobSlugs().catch(err => console.error("[startup] backfillJobSlugs failed:", err));

const app: Express = express();

app.use(cors());

// Capture the raw request body so webhook handlers can verify Meta's
// X-Hub-Signature-256 HMAC before trusting the parsed JSON. The `verify`
// callback runs before parsing finishes, so it sees the exact bytes Meta sent.
app.use(express.json({
  limit: "5mb",
  verify: (req: Request, _res, buf) => {
    (req as any).rawBody = Buffer.from(buf);
  },
}));
app.use(express.urlencoded({ extended: true }));

// SEO routes (sitemap.xml, robots.txt) are mounted at root so they're
// reachable at /sitemap.xml and /robots.txt — required by search engines.
app.use(seoRouter);

app.use("/api", router);

export default app;
