import {Router} from "express";
import {gethealth} from "../controllers/healthController.js";


const router = Router();

router.get("/",gethealth);

export default router;