import { Router } from "express";
import { authToken } from "../middlewares/auth";
import { walletController } from "../controllers/walletController";

const router = Router();

router.post('/wallet', authToken, walletController);

export default router;