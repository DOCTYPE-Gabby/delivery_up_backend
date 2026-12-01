
import  jwt  from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";


export const authToken = (async (req: Request, res: Response, next: NextFunction)=> {
    const data = req.headers[`authorization`];
    const token = data?.split(' ')[1];
    if (!token) return res.status(403).json({succes: false, message: "token não fornecido"});
    const KEY = String(process.env.JWT_KEY);
    jwt.verify(token, KEY, (err, user)=> {
        if (err) return res.status(403).json({message: "Invalid Token"});
        (req as any).user = user;
        next();
    });

});

