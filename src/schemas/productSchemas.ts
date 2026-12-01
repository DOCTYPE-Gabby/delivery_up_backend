import z from "zod";

export const productSchema = z.object({
    item_name: z.string()
        .min(1, 'Product name is required')
        .max(200, 'Product name cannot exceed 200 characters'),
        
    item_description: z.string()
        .min(1, 'Description is required')
        .max(500, 'Description cannot exceed 500 characters'),
        
    price: z.number({
        message: "Price must be a valid number" 
    }).positive('Price must be greater than zero'),
        
    category: z.string().default('MAIN')
});

export const cartItemSchema = z.object({
    
    item_id: z.string(),
    item_store_id: z.string(),
    item_name: z.string(),
    item_description: z.string(),
    price: z.coerce.number(),
    category: z.string(),
})
export type ProductSchemaType = z.infer<typeof productSchema>;