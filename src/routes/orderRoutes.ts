import { Router } from "express";
import { createOrderController, getOrdersController } from "../controllers/orderControllers";
import { validateBody } from "../middlewares/validate";
import { OrderSchema } from "../schemas/orderSchemas";
import { authToken } from "../middlewares/auth";

const router = Router();
router.get("/user/orders", authToken, getOrdersController) 
router.post("/order", authToken, createOrderController);




export default router;