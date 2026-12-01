
import pool from "../database/db";

export const calculateOrderPrice = async (items: any, walletAmount: number) => {
    let totalPrice = 0;

    for (const item of items) {
        const subtotal = Number(item.price) * item.quantity;
        totalPrice += subtotal;
    }

    if (totalPrice > walletAmount) {
        return {
            success: false,
            message: "Order failed, not enough funds!",
            total: 0,
        };
    }

    return {
        success: true,
        message: "Success!",
        total: totalPrice,
    };
};

export const checkWalletAmount = async (client: any, userId: string) => {
    const checkWallet = await client.query(
        `SELECT amount FROM wallets WHERE user_id = $1`,
        [userId],
    );
    if (checkWallet.rows.length === 0) {
        return null;
    }
    return Number(checkWallet.rows[0].amount);
};

export const payOrder = async (
    client: any,
    userId: string,
    orderTotalPrice: number,
) => {
    const updateWallet = await client.query(
        `UPDATE wallets SET amount = amount - $1 WHERE user_id = $2`,
        [orderTotalPrice, userId],
    );
    if ((updateWallet.rowCount ?? 0) === 0) {
        return { success: false, message: "Could not update ammount", data: null };
    } else {
            return {success: true, message: 'Wallet updated successfully', data: updateWallet}; 
    }
};

export const depositMoney = async (user_id: string, amount: number) => {
    const QUERY = `UPDATE wallets SET amount = amount + $1 WHERE user_id = $2`;
    const update = await pool.query(QUERY, [amount, user_id]);
    if ((update.rowCount ?? 0) > 0) {
        return {
            success: true,
            message: "Deposit successful. Your balance has been updated.",
            data: "",
        };
    }
    return {
        success: false,
        message: "Deposit Unsuccessful: Your transaction could not be processed.",
        data: null,
    };
};
