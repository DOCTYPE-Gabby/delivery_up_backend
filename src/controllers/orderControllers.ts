import pool from "../database/db";
import { Request, Response } from "express";
import { getOrdersService, createOrderService } from "../services/orderServices";


export const getOrdersController = async (req: Request, res: Response) => {
    
    
    const {email} = (req as any).user;
    /*console.log('user data', email)
    const query = `
        SELECT orders.* FROM orders
        JOIN users ON users.user_id = orders.user_id
        WHERE users.email = $1 
    `;*/
    
    const data = await getOrdersService(email) //change to user_id
    if (data.data !== null) {
        
        return res.send(data.data)

    } else {
        return res.send('Could not find the orders')
    }
    

}

export const createOrderController = async (req: Request , res: Response) => {
    
    try {
        const {user_id} = (req as any).user
        const order = await createOrderService(user_id);
        if (!order.success) {
           return res.json({message: order.message})
        }
        return res.status(201).json({message: order.message})

    } catch  {
        return res.json({message: 'error order controller'})

    }
    
};