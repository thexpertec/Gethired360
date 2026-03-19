import { Router, type IRouter } from "express";
import healthRouter from "./health";
import candidatesRouter from "./candidates";
import jobsRouter from "./jobs";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/candidates", candidatesRouter);
router.use("/jobs", jobsRouter);

export default router;
