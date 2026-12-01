import jwt from "jsonwebtoken";
import { Request, Response } from "express";
import { findUserByLogin, createUserAccount, createUserAddress, getUserProfile, updateUserInfo} from "../services/userServices";
import { userLoginData } from "../schemas/userSchemas";
import { upLoadImageToCloud, uploadStorePicturesCloudinary } from "../services/cloudinaryServices";


export const userLoginPostGenerateToken = async (req: Request, res: Response) => {
   
    const {email, password_hash} = req.body;
    try {
        const userResult = await findUserByLogin(email, password_hash);
        console.log('chegou post gera token')
        if (!userResult.success) {
            console.log('entrou 401')
            return res.status(401).json({success: userResult.success, message: userResult.message, data: null})
        };

        const user = userResult.data;

        const userData = {
            user_id: user.user_id,
            email: user.email,
            hasstore: user.store_id
        }
        const KEY = process.env.JWT_KEY as string;

        const token = jwt.sign({user_id: userData.user_id, email: userData.email}, KEY, {expiresIn: '12h'});
        console.log('entrou 200')
        return res.status(200).json({
            success: true, 
            message: "Login successful", 
            token: token, 
            hasStore: userData.hasstore
        })

    } catch (error: any) {
        console.log('Error userLoginPostGenerateToken ', error);
        return res.status(500).json({success: false, message: 'Internal server error userpostgeratoken'});
    }

};

export const getUserController = async (req: Request, res: Response) => {
    const {user_id} = (req as any).user;
    const user = await getUserProfile(user_id)
    if (user.success) {
       return res.status(200).json({ success: true, data: user.data });
    } else {
        res.status(400).json({ success: false, message: user.message || 'Internal server error' });
    }
}

export const createUserAccountController = async (req: Request, res: Response, ) => {
 
    const user = req.body;
    
    try {
        let photoUrl: string | undefined = undefined;
        const userFolder = 'profile_picture_user'
        if (req.files) {
            const uploadResult = await uploadStorePicturesCloudinary({profile_picture: req.file?.buffer}, userFolder);
            if (uploadResult && uploadResult.profile_picture) {
                photoUrl = uploadResult.profile_picture
            }
        }

        const createdUser = await createUserAccount(user, photoUrl);

        if (!createdUser) {
            return res.status(409).json({success: false, message: "User already registered"})
        } else {
            return res.status(201).json({success: true, message: "user created successfully!", data: createdUser})
        }
    } catch (error){
           return res.status(500).json({message: 'Internal server error createUserAccountController',
            debug: error instanceof Error ? error.message : error
           });

    };
    
    
    
};


export const validateUserAddressController = async (req: Request, res: Response) => {
    const user_id = (req as any).user;
    const userData = req.body;
    const result = await createUserAddress(user_id, userData)
};




export const updateUserController = async (req: Request, res: Response) => {
    
    const user = req.body;
    const {user_id} = (req as any).user;
    const files = (req.files as any[]) || [];
    const photo = files.find(file => file.fieldname === 'profile_photo')
    console.log('photo ', photo, files)
    if (!photo) {
        const updateUser = await updateUserInfo(user_id, user)
        
        
    }
    if (photo) {
        const folder = 'profile_picture_user';
        const buffer = photo?.buffer;
        const photosToUpload:Record<string, Buffer> = {};
        photosToUpload.profile_picture = buffer;
        const uploadedPhoto = await upLoadImageToCloud(buffer, folder);
        if (uploadedPhoto) {
            const userUpdate = await updateUserInfo(user_id, user, uploadedPhoto)
           
        }
    } 
   
     
}

