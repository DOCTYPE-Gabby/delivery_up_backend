import {
  postCart,
  getCart,
  updateQttCartItem,
  deleteItemFromCart,
} from "../services/cartServices";
import { Request, Response } from "express";

export const getCartController = async (req: Request, res: Response) => {
  const { user_id: USER } = (req as any).user;
  if (!USER) {
    return res.status(400).json({ success: false, message: "User not found" });
  }

  const result = await getCart(USER);
  if (result.success) {
    return res
      .status(200)
      .json({ success: true, message: "Cart found", data: result.data });
  } else {
    return res
      .status(400)
      .json({ sucess: false, message: "Cart not found", data: [] });
  }
};

export const postCartController = async (req: Request, res: Response) => {
  const { user_id: USER } = (req as any).user;
  const item = req.body;
  if (!item || !USER) {
    return res
      .status(400)
      .json({ success: false, message: "Error, req undefined" });
  }

  const result = await postCart(item, USER);

  if (result.success) {
    return res.status(200).json({ success: true, message: result.message });
  } else {
    return res.status(400).json({ success: false, message: result.message });
  }
};

export const patchCartController = async (req: Request, res: Response) => {
  const { user_id } = (req as any).user;
  const { item_id, quantity } = req.body;
  const updatedCart = await updateQttCartItem(user_id, item_id, quantity);
  if (updatedCart.success) {
    return res
      .status(200)
      .json({
        success: true,
        message: updatedCart.message,
        data: updatedCart.data,
      });
  } else {
    return res
      .status(404)
      .json({ success: false, message: updatedCart.message });
  }
};

export const deleteCartController = async (req: Request, res: Response) => {
  const { user_id } = (req as any).user;
  const { item_id } = req.body;
  if (!user_id || !item_id) {
    return res.status(404);
  }

  const data = await deleteItemFromCart(user_id, item_id);
  if (data.success) {
    return res.json({ message: "Item deleted successfully" });
  }
};
