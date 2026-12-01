import z from "zod";
//cadastro
export const createStoreAccountSchema = z.object({
    store_name: z.string().min(1, 'too short').max(200, 'too big'),
    street_name: z.string().min(1, 'too short').max(200, 'too long'),
    neighborhood: z.string().min(1, 'too short').max(200, 'too long'),
    zip_code: z.string().min(1,'too short').max(14, 'too long'),
    number: z.string().min(1, 'too  short').max(100, 'Numbner too long'),
    complement: z.string().min(1, 'too short').max(200, 'too long'),
    city: z.string().min(1, 'too short').max(100, 'too long')
   
});
 

export const updateStoreAccount = z.object({
    store_name: z.string().min(1, 'too short').max(200, 'too long'), 
    
});

export type createStoreAccountType = z.infer<typeof createStoreAccountSchema>