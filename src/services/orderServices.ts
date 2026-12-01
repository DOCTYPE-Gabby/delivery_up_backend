import pool from "../database/db";
import { QueryResult } from "pg";
import { OrderInput } from "../schemas/orderSchemas";
import { checkWalletAmount, calculateOrderPrice, payOrder} from "./walletServices";

//service
export const getOrdersService = async (data: string) => {
    
    const email = data;
    const query = `SELECT orders.order_id,
    orders.user_id,
    orders.total_price,
    orders.status,
    orders.created_at,
    
    order_items.quantity,
    order_items.unit_price,
    
    users.user_name,
    items.item_name,
    items.item_description,
    items.price
    
    FROM  orders
    JOIN users ON users.user_id = orders.user_id
    JOIN order_items ON order_items.order_id = orders.order_id
    JOIN items ON items.item_id = order_items.item_id
    WHERE users.email = $1`

    const dataUser: QueryResult  = await pool.query(query, [email]);
    if (dataUser.rows.length > 0) {
        return {status: "success!", data: dataUser.rows}
    } else {
        return {status: "error", data: null}

    };
   
};

export const createOrderService = async (user_id: string) => {
    
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const cartQuery = await client.query(`SELECT carts.user_id, carts.item_id, item_store_id, quantity, price FROM carts 
JOIN items on carts.item_id = items.item_id
WHERE carts.user_id = $1`, [user_id]);
        if (cartQuery.rows.length === 0) {
            await client.query('ROLLBACK');
            return {success: false, message: 'Could not find user!', data: null};
        };
        

        const amount = await checkWalletAmount(client, user_id);
       if (amount === null) {
        
            await client.query('ROLLBACK')
            return { success: false, message: "Wallet not found. Please verify your account or try again.", data: null};
       }
       
        const orderTotalPrice = await calculateOrderPrice(cartQuery.rows, amount);
        
        if (!orderTotalPrice.success) {
            await client.query('ROLLBACK');
            return {success: false, message: orderTotalPrice.message};
        };      
        const pay = await payOrder(client, user_id, orderTotalPrice.total);
        if (!pay) {
            await client.query('ROLLBACK');
            return {error: 'payment error'}
        } else {
            console.log('entrou pedido')
            const orderResult = await client.query(`INSERT INTO orders(user_id, store_id, 
        total_price,status)VALUES($1,$2,$3,$4)RETURNING order_id`, [user_id, cartQuery.rows[0].item_store_id, orderTotalPrice.total, 'paid']);
        const orderId = orderResult.rows[0].order_id;

        for (const item of cartQuery.rows) {
            await client.query(`INSERT INTO order_items(order_id, item_id, quantity, 
            unit_price)VALUES($1,$2,$3,$4)`,[orderId, item.item_id, item.quantity, item.price]);
        };
       
        await client.query('COMMIT');
        return {success: true, message: 'Order placed successfully.', data: orderId}

        }
        
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
        
    } finally {
        client.release();
    };
}; 