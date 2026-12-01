import { Request, Response } from "express";
import { getUserAddresses, createUserAddress } from "../services/userServices";
import { success } from "zod";

export const addressController = async (req: Request, res: Response) => {
    const { user_id } = (req as any).user;
    const addressData = req.body;

    if (req.method === "GET") {
        const result = await getUserAddresses(user_id);
        return result
            ? res.json({success: result.success, data: result.data})
            : res.status(404).json({success: false});
    }

    if (req.method === "POST") {
        const result = await createUserAddress(user_id, addressData);
        if (result.success) {
            return res.status(201).json({success: result.success, message: result.message});

        } else {
            return res.json({success: result.success, message: result.message})      
        }
        
    }
};
