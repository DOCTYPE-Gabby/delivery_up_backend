import { Request, Response } from "express";
import { depositMoney } from "../services/walletServices";

export const walletController = async (req: Request, res: Response) => {
  const { user_id } = (req as any).user;
  const { amount } = req.body;

  const dep = await depositMoney(user_id, amount);

  return res.json({ success: dep.success, message: dep.message });
};
