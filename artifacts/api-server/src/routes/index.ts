import { Router, type IRouter } from "express";
import healthRouter from "./health";
import leadsRouter from "./leads";
import pipelineRouter from "./pipeline";
import statsRouter from "./stats";
import scanRouter from "./scan";
import scansRouter from "./scans";
import followupsRouter from "./followups";

const router: IRouter = Router();

router.use(healthRouter);
router.use(statsRouter);
router.use(leadsRouter);
router.use(pipelineRouter);
router.use(scanRouter);
router.use(scansRouter);
router.use(followupsRouter);

export default router;
