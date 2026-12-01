import z from "zod";

export const userPostAddress = z.object({
    street_name: z.string()
        .min(1, "Street name is required")
        .max(200, "Street name cannot exceed 200 characters"),
        
    neighborhood: z.string()
        .min(1, "Neighborhood is required")
        .max(250, "Neighborhood cannot exceed 250 characters"),
        
    zip_code: z.string()
        .min(10, "Invalid ZIP code. It must be at least 10 characters long")
        .max(11, "ZIP code cannot exceed 11 characters"),
        
    number: z.string()
        .min(1, "Number is required")
        .max(20, "Number cannot exceed 20 characters"),
        
    complement: z.string()
        .min(1, "Complement is required")
        .max(100, "Complement cannot exceed 100 characters"),
        
    nickname: z.string()
        .min(1, "Address nickname is required")
        .max(100, "Nickname cannot exceed 100 characters"),
        
    city: z.string()
        .min(1, "City is required")
        .max(100, "City cannot exceed 100 characters")
});



export type userAddressSchema = z.infer<typeof userPostAddress>;
