import { Router } from "express";
import userRoutes from "../routers/user/userRouters"
import projectRoutes from "../routers/project/projectRouters"

const router = Router();

router.use("/auth", userRoutes);
router.use("/project", projectRoutes);

export default router;