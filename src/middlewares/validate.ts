import { Request, Response, NextFunction } from "express";
import { ZodObject, ZodError, ZodSchema } from "zod";
import { userLoginData} from "../schemas/userSchemas";


export const validateBody = (schema: ZodSchema) => {
    return async(req: Request, res: Response, next: NextFunction) => {
        try {
            
            const cleanData = await schema.parseAsync(req.body);
            req.body = cleanData;
            return next();
        } catch (error) {
            if (error instanceof ZodError) {
                console.log('<--ERROR:-->')
                console.dir(error.issues, { depth: null });
                return res.status(400).json({message: error.issues});
            };
        return res.status(500).json({message: "Internal server error validate body middleware"});
    };
    };
};

/*export const validateUserCreatedAccount = (schema: ZodSchema ) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await schema.parseAsync(req.body) as any;
            console.log('validate user created accout', req.body);
            const cleanUser: newUserDB = {
                username: user.username, 
                email: user.email,
                password: user.password
            };
            req.body = cleanUser;
            return next();
        } catch(error){
            return res.status(400).json({ message: "Dados inválidos", error });

        };
    };
};*/

export const updateUser = (schema:ZodSchema) => {
    return async (req: Request, res: Response) => {
        const userData = await schema.parseAsync(req.body)
    }

};
