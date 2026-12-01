import { Request, Response } from "express";
import getStores from "../services/home";
export default async function renderHome(req: Request, res: Response){
    const data = await getStores();
    
    if (data) {
        res.json(data.data)

    } else {
        res.status(404).json({message: 'not found'})
    }
    



}