import { z } from "zod";

const orderItemSchema = z.object({
    item_id: z.uuid(),
    quantity: z.number().int().min(1),
    //unit_price: z.number().positive()
});

export const OrderSchema = z.object({
    //user_email: z.string(),
    store_id: z.uuid(),
    //total_price: z.number().positive(),
    //status: z.string().max(50),

    items: z.array(orderItemSchema).min(1)

});
export type OrderItemSchemaType = z.infer<typeof orderItemSchema>
export type OrderInput = z.infer<typeof OrderSchema>; 