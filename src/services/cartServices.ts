import pool from "../database/db";
import { OrderItemSchemaType } from "../schemas/orderSchemas";

export const getCart = async (user_id: string) => {
    try {
        const cart = await pool.query(
            `SELECT carts.item_id, item_name, price, item_description, quantity FROM carts
    JOIN items ON carts.item_id = items.item_id WHERE user_id = $1`,
            [user_id],
        );

        if (cart.rows.length > 0) {
            return {
                success: true,

                data: cart.rows,
            };
        } else {
            return {
                success: false,
                message: "Cart not found",
                data: [],
            };
        }
    } catch (error: any) {
        console.error("Error in getCart:", error);
        return { success: false, message: "Internal server error on cart" };
    }
};

export const postCart = async (item: OrderItemSchemaType, user_id: string) => {
    try {
        const userCart = await pool.query(
            `SELECT * FROM carts WHERE user_id = $1 AND item_id = $2`,
            [user_id, item.item_id],
        );
        if (userCart.rows.length > 0) {
            const quantity = await pool.query(
                `UPDATE carts SET quantity = quantity + 1 WHERE user_id = $1 AND item_id = $2`,
                [user_id, item.item_id],
            );
            if ((quantity.rowCount ?? 0) > 0) {
                return { success: true, message: "Item quantity updated successfully" };
            }
            return { success: false, message: "Could not update item quantity" };
        } else {
            const insert = await pool.query(
                `INSERT INTO carts(user_id, item_id, quantity) VALUES($1, $2, 1)`,
                [user_id, item.item_id],
            );
            if ((insert.rowCount ?? 0) > 0) {
                return { success: true, message: "Item added to cart successfully" };
            }
            return { success: false, message: "Could not add item to cart" };
        }
    } catch (error: any) {
        console.error("Error in postCart:", error);
        return { success: false, message: "Internal server error on cart" };
    }
};

export const updateQttCartItem = async (
    user_id: string,
    item_id: string,
    quantity: number,
) => {
    try {
        const QUERY = `UPDATE carts SET quantity = $1 WHERE user_id = $2 AND item_id = $3 RETURNING quantity`;
        const updateQttItem = await pool.query(QUERY, [quantity, user_id, item_id]);
        if (updateQttItem.rowCount) {
            const item = {
                item_id: item_id,
                newQtt: updateQttItem.rows[0].quantity,
            };

            return { success: true, message: "Update successfully", data: item };
        } else {
            return { sucess: false, message: "Update failed!", data: null };
        }
    } catch (error: any) {
        console.error("Error in updateCartItem:", error);
        return { success: false, message: "Internal Server Error" };
    }
};

export const deleteItemFromCart = async (user_id: string, item_id: string) => {
    try {
        const query = `DELETE FROM carts WHERE user_id = $1 AND item_id = $2`;
        const data = await pool.query(query, [user_id, item_id]);
        if (data.rowCount === 0) {
            return { success: false, message: "Failed in deleting item", data: null };
        } else {
            return { success: true, message: "Item deleted successfully" };
        }
    } catch (error: any) {
        console.error("Error in updateCartItem:", error);
        return { success: false, message: "Internal Server Error" };
    }
};
