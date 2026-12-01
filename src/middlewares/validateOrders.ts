import { Request, Response, NextFunction } from "express";
import { ZodObject, ZodError, ZodSchema } from "zod";
import { OrderInput } from "../schemas/orderSchemas";

export const userCreateOrder = (req: Request, res: Response, next: NextFunction) => {
    return async (schema: ZodSchema) => {
        try {
            const data = await schema.parseAsync(req.body);
            req.body = data
            data as OrderInput;
            next()

        } catch (error) {
        
    }
       
    } 

}