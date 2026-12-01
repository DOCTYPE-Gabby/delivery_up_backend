import { Router } from "express";
import renderHome from "../controllers/homeController";

const router = Router();

router.get('/home', renderHome);

export default router;