import {Router} from "express";
import {gethealth} from "../controllers/healthController.js";


const healthrouter = Router();

healthrouter.get("/",gethealth);

export default healthrouter;