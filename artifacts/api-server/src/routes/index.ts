import { Router, type IRouter } from "express";
import healthRouter from "./health";
import candidatesRouter from "./candidates";
import jobsRouter from "./jobs";
import chatRouter from "./chat";
import adminRouter from "./admin";
import skillsRouter from "./skills";
import employersRouter from "./employers";
import webhooksRouter from "./webhooks";
import inboxRouter from "./inbox";
import publicRouter from "./public";
import cmsRouter from "./cms";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/candidates", candidatesRouter);
router.use("/jobs", jobsRouter);
router.use("/chat", chatRouter);
router.use("/admin", adminRouter);
router.use("/skills", skillsRouter);
router.use("/employers", employersRouter);
router.use("/webhooks", webhooksRouter);
router.use("/inbox", inboxRouter);
router.use("/public", publicRouter);
router.use("/cms", cmsRouter);

export default router;
