import { Router } from "express";
import { validateBody } from "../middlewares/validate";
import { authToken } from "../middlewares/auth";
import { userLoginSchema, userCreateAccountSchema, updateUserSchema } from "../schemas/userSchemas";
import { userLoginPostGenerateToken, createUserAccountController, getUserController, updateUserController } from "../controllers/userController";
import {addressController} from "../controllers/addressController"
import {userPostAddress} from "../schemas/addressesSchemas";
import {uploadGenericFiles} from "../middlewares/multer";

const router = Router();

router.post("/login", validateBody(userLoginSchema), userLoginPostGenerateToken);
router.post("/register", validateBody(userCreateAccountSchema), createUserAccountController);
router.post("/register-address", authToken, validateBody(userPostAddress), addressController);
router.get('/my-addresses', authToken, addressController);
router.get('/user', authToken, getUserController);
router.patch('/update', authToken, uploadGenericFiles, updateUserController);

export default router;