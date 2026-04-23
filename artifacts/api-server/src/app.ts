import express, { type Express } from "express";
import cors from "cors";
import router from "./routes";
import seoRouter from "./routes/seo";

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SEO routes (sitemap.xml, robots.txt) are mounted at root so they're
// reachable at /sitemap.xml and /robots.txt — required by search engines.
app.use(seoRouter);

app.use("/api", router);

export default app;
