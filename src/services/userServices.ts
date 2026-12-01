import pool from "../database/db";
import {
  userCreateAccount,
  userDB,
  userUpdateSchema,
} from "../schemas/userSchemas";
import bcrypt from "bcrypt";
import { buildUpdateQuery } from "../utils/helpers";

export const findUserByLogin = async (
  email: string,
  plain_password: string,
) => {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  if (result.rows.length === 0) {
    return { success: false, message: "User does not exist", data: null };
  }
  const user = result.rows[0];

  const isPasswordValid = await bcrypt.compare(
    plain_password,
    user.password_hash,
  );

  if (!isPasswordValid) {
    return { success: false, message: "Invalid email or password", data: null };
  }

  return { success: true, message: "Login successful", data: user };
};

export const getUserProfile = async (user_id: string) => {
  try {
    const user = await pool.query(
      `SELECT user_name, email, url FROM users LEFT JOIN user_photos ON users.user_id = user_photos.photo_user_id WHERE users.user_id = $1`,
      [user_id],
    );

    if (user.rows.length > 0) {
      return { success: true, data: user.rows[0] };
    } else {
      return { success: false, data: null };
    }
  } catch (error: any) {
    console.error("Error getUserProfile ", error);
    return { success: false, message: "Internal server error", data: null };
  }
};

export const createUserAccount = async (
  newUser: userCreateAccount,
  url?: string,
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const queryUser = await client.query(
      `SELECT * FROM users WHERE email = $1`,
      [newUser.email],
    );
    if (queryUser.rows.length > 0) {
      await client.query("ROLLBACK");
      return null;
    }
    const saltRounds = 10;
    const passHash = await bcrypt.hash(newUser.password, saltRounds);

    const result = await client.query(
      `INSERT INTO users(user_name, email, 
     password_hash, user_role) VALUES($1,$2,$3,$4) RETURNING user_id, user_name, email, user_role`,
      [newUser.username, newUser.email, passHash, "CLIENT"],
    );

    const createdUser = result.rows[0];
    await client.query(`INSERT INTO wallets(user_id, amount)VALUES($1, $2)`, [
      createdUser.user_id,
      0,
    ]);

    if (!url) {
      await client.query(
        `INSERT INTO user_photos(photo_user_id, url) VALUES($1, 'https://res.cloudinary.com/bc7ozxpq/image/upload/v1793148127/Black_and_White_Minimalist_Initials_Monogram_Logo_1.png')`,
        [createdUser.user_id],
      );
    } else {
      await client.query(
        `INSERT INTO user_photos(photo_user_id, url)VALUES($1,$2)`,
        [createdUser.user_id, url],
      );
    }

    await client.query("COMMIT");
    return createdUser;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateUserInfo = async (
  user_id: string,
  user: userUpdateSchema,
  url?: string,
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userUpdate = buildUpdateQuery(
      "users",
      { user_name: user.user_name, email: user.email },
      "user_id",
      user_id,
    );
    if (userUpdate) {
      const updt = await client.query(userUpdate.query, userUpdate.values);

      if (updt.rowCount === 0) {
        await client.query("ROLLBACK");
        return "User not found";
      }
    }

    if (url) {
      const photoUpdate = await client.query(
        `UPDATE user_photos SET url = $1 
         WHERE photo_user_id = $2`,
        [url, user_id],
      );

      if (photoUpdate.rowCount === 0) {
        await client.query(
          `INSERT INTO user_photos(photo_user_id, url) VALUES($1,$2)`,
          [user_id, url],
        );
      }
    }

    await client.query("COMMIT");
    return { success: true, message: "Update Successful" };
  } catch (error: any) {
    await client.query("ROLLBACK");
    console.log("error in update userinfo", error);
    return { success: false, message: "Internal server error" };
  } finally {
    client.release();
  }
};

export const createUserAddress = async (user_id: any, address: any) => {
  try {
    const { street_name, neighborhood, zip_code, number, complement, city } =
      address;
    const query = await pool.query(
      `INSERT INTO addresses(user_address_id, street_name, neighborhood, zip_code, number, complement, city)
   VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [user_id, street_name, neighborhood, zip_code, number, complement, city],
    );
    if (query.rows[0]) {
      return {
        success: true,
        message: "Address registered successfully.",
        data: "",
      };
    } else {
      return {
        success: false,
        message: "address registration failed",
        data: null,
      };
    }
  } catch (error: any) {
    console.error("Error in createUserAddress ", error);
    return { success: false, message: "Internal server error" };
  }
};

export const getUserAddresses = async (user_id: string) => {
  const query = await pool.query(
    "SELECT * FROM addresses WHERE user_address_id = $1",
    [user_id],
  );
  if (query.rows[0]) {
    return { success: true, message: "success", data: query.rows };
  } else {
    return { success: false, message: "user not found", data: null };
  }
};
