import { Router } from "express";
import { validateBody } from "../middlewares/validate";
import { createStoreAccountSchema } from "../schemas/merchantSchemas";
import { authToken } from "../middlewares/auth";
import { createStoreAccountController, getStoreMenus, getMyStore, newItemController } from "../controllers/storeControllers";
import {postCartController, getCartController, patchCartController, deleteCartController} from "../controllers/cartControllers"
import { cartItemSchema } from "../schemas/productSchemas";
import { uploadGenericFiles } from "../middlewares/multer";
import { updateStoreController, getStoreMenuItems } from "../controllers/storeControllers";
const router = Router();

router.post("/create-store", authToken, validateBody(createStoreAccountSchema), createStoreAccountController);
router.get('/home/:store_id/menu', getStoreMenus); 
router.post('/cart', authToken, validateBody(cartItemSchema), postCartController);
router.get('/cart', authToken, getCartController);
router.patch('/cart', authToken, patchCartController);
router.delete('/cart/delete', authToken, deleteCartController)
router.get('/store', authToken, getMyStore);
router.patch('/store/profile', authToken, uploadGenericFiles, updateStoreController);
router.get('/my-store/menu', authToken, getStoreMenuItems)
router.post( '/my-store/new-item', authToken, uploadGenericFiles, newItemController)
export default router;