import { Router } from "express";
import { signin, signout, signup } from "../../controllers/user/userControllers";

const router = Router();

router.post("/signin", signin);
router.post("/signup", signup);
router.post("/signout", signout);

export default router;