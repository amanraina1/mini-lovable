import { Router } from "express";
import { createProject } from "../../controllers/project/projectControllers"

const router = Router();

router.post("/", createProject);

export default router;