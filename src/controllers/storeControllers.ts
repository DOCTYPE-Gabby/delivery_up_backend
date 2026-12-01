import { Request, Response } from "express";
import { createStore, storeMenus, getStore, updateStoreInfo, getMyStoreItems, addNewItemToMenu } from "../services/storeServices";
import { uploadStorePicturesCloudinary } from "../services/cloudinaryServices";
import { profile } from "node:console";
import { success } from "zod";

export const getMyStore = async (req: Request, res: Response) => {
    const {user_id} = (req as any).user
    const myStore = await getStore(user_id)
    
    if (myStore.success) {
        
        res.status(200).json({success: myStore.success, message: myStore.message, data: myStore.data})
    } else {
        console.log('store get controller else: ', myStore)
        res.status(400).json({success: myStore.success, message: myStore.message, data: myStore.data})
    }
} 

export const createStoreAccountController = async (req: Request, res: Response)=>  {
    const user = (req as any).user;
   
    const storeData = {
        store_owner_id: user.user_id,
        body: req.body
    };
   
    const newStore = await createStore(storeData);
    if (newStore.success) {
        return res.status(201).json({success: newStore.success});

    } else {
        return res.status(400).json({success: newStore.success, message: newStore.message}); //add o campo city na tabela de endereços e no schema
       
    };
}; 

export const getStoreMenus = async (req: Request, res: Response)=> {
    const {store_id} = (req as any).params;
    console.log('ENTROU GET STORE MENUS ', store_id)
    
    if (!store_id) {
        return {success: false, message: "Error", data: null};

    };

    
    const menu = await storeMenus(store_id);
    if (menu.success) {
        res.status(200).json({success: menu.success, data: menu.data})
   } else {
        res.status(400).json({success: false, message: menu.message, data: null})
   }

} 

export const getStoreMenuItems = async (req: Request, res: Response) => {
    const {user_id} = (req as any).user;
    if (user_id) {
        const storeMenu = await getMyStoreItems(user_id);
        if (storeMenu.success) {
            return res.status(200).json({success: storeMenu.success, data: storeMenu.data});
        } else {
            return res.status(500).json({success: storeMenu.success, data: null});
        };

    } else {
        return {success: false, data: null};
    };
    
} 

export const updateStoreController = async (req: Request, res: Response) => {
  try {
    const {user_id} = (req as any).user;
    const {store_name} = req.body;

    const files = (req.files as any[]) || [];
    const folder = 'store_pictures'

    const profileFile = files.find(file=> file.fieldname === 'profile_picture');
    const bannerFile = files.find(file=> file.fieldname === 'banner');

    const profileBuffer = profileFile?.buffer;
    const bannerBuffer = bannerFile?.buffer;
    console.log('buffer extraído do any():', { profile: !!profileBuffer, banner: !!bannerBuffer });

    const photosToUpload: Record<string, Buffer> = {};
        if (profileBuffer) photosToUpload.profile_picture = profileBuffer;
        if (bannerBuffer) photosToUpload.banner = bannerBuffer;

    const uploadedPhotos = await uploadStorePicturesCloudinary(photosToUpload, folder);
    
        const fieldsToUpdate: any = {};
        if (store_name) fieldsToUpdate.store_name = store_name;
        if (uploadedPhotos.profile_picture) fieldsToUpdate.profile_picture = uploadedPhotos.profile_picture;
        if (uploadedPhotos.banner) fieldsToUpdate.banner = uploadedPhotos.banner;

        await updateStoreInfo(user_id, fieldsToUpdate);

    return res.status(200).json({success: true, message: 'Store updated successfully'})
  } catch (error: any) { 
    
    return res.status(500).json({success: false, message: 'Internal Server Error'})

  }
} 

export const newItemController = async (req: Request, res: Response) => {
    
    const folder = 'item_pictures'
    const {user_id} = (req as any).user
    const itemData = req.body
    if (!user_id || !itemData) {
        
        return res.status(400).json({success: false, message: 'Invalid request data'})
    }
    let photoUrl: string | undefined = undefined;

    const files  = req.files as Express.Multer.File[];
    const itemPhotoFile = files?.find(file => file.fieldname === 'item_photo');
    const itemPhotoBuffer = itemPhotoFile ? itemPhotoFile.buffer : undefined;
    
    if (itemPhotoBuffer) {
        
        const upload = await uploadStorePicturesCloudinary({item_photo: itemPhotoBuffer}, folder );
        if (upload && upload.item_photo) {
            photoUrl = upload.item_photo;
        };
    };

    const result = await addNewItemToMenu(user_id, itemData, photoUrl);
    if (result.success){
        return res.status(200).json({ success: true, message: result.message, data: result.data });
    } else {
        return res.status(400).json({ success: false, message: result.message });
    }
        
} 