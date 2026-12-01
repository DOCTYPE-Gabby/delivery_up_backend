import z from "zod";

export const userLoginSchema = z.object({
    email: z.string().email(),
    password_hash: z.string()
});

export const DBUserSchema = z.object({
    user_id: z.string(),
    email: z.string().email(),
    password_hash: z.string()

})

export const updateUserSchema = z.object({
    user_name: z.string().optional(),
    email: z.string().email().optional(),
    //url: z.string().nullable()
});

export const userCreateAccountSchema = z.object({
    username: z.string().min(1, "Username is required")
    .max(100, "Username is too long"),
    email: z.email("Please enter a valid email address"),
    confirmEmail: z.email("Please enter a valid email address"),
    password_hash: z.string().min(8, "Password must be at least 8 characters long"),
    confirmPassword: z.string().min(8, "Password must be at least 8 characters long"),
    
    
}).refine((data)=> data.email === data.confirmEmail, {
    message: "Email addresses do not match",
    path: ["confirmEmail"],
}).refine((data)=> data.password_hash === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
}).transform((data)=> ({
    username: data.username,
    email: data.email,
    password: data.password_hash

}));




export type userUpdateSchema = z.infer<typeof updateUserSchema>
export type userLoginData = z.infer<typeof userLoginSchema>;
export type userDB = z.infer<typeof DBUserSchema>;
export type userCreateAccount = z.infer<typeof userCreateAccountSchema>;
