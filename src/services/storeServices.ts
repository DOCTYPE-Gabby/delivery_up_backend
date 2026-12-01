import { success } from "zod";
import pool from "../database/db";
import { buildUpdateQuery } from "../utils/helpers";
import { fi } from "zod/locales";

export const getStore = async (user_id: string) => {
  try {
    const storeInfo = await pool.query(
      `
             SELECT stores.*, profile.url AS profile_picture, 
             banner.url AS banner
             FROM stores
             LEFT JOIN store_photos AS profile
             ON profile.photo_store_id = stores.store_id
             AND profile.photo_type = 'profile'
             LEFT JOIN store_photos AS banner
             ON banner.photo_store_id = stores.store_id
             AND banner.photo_type = 'banner'
             WHERE stores.store_owner_id = $1`,
      [user_id],
    );
    if (storeInfo.rows.length > 0) {
      return {
        success: true,

        data: storeInfo.rows[0],
      };
    } else {
      return {
        success: false,
        message: "Create store failed",
        data: [],
      };
    }
  } catch (error: any) {
    console.error("Error in getStore:", error);
    return {
      success: false,
      message: "Internal server error on getStore",
      data: null,
    };
  }
};

export const createStore = async (data: any, url?: string) => {
  console.log("bateu chegou", data);
  const storeProfilePicture =
    url ||
    "https://res.cloudinary.com/bc7ozxpq/image/upload/v1793148127/Black_and_White_Minimalist_Initials_Monogram_Logo_1.png";
  const storeBannerPicture =
    "https://res.cloudinary.com/bc7ozxpq/image/upload/v1793658043/Copy_of_BURGER_2.png";
  const findUserQuery = await pool.query(
    `SELECT * FROM users WHERE user_id = $1`,
    [data.store_owner_id],
  );

  let userId;

  if (findUserQuery.rows[0]) {
    userId = findUserQuery.rows[0].user_id;
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const newStore = await client.query(
      "INSERT INTO stores (store_owner_id, store_name) VALUES ($1, $2) RETURNING store_id",
      [userId, data.body.store_name],
    );

    if (newStore.rowCount) {
      const storeAddress = await client.query(
        `INSERT INTO store_addresses(store_id, 
                street_name, neighborhood, zip_code, number, complement, city) VALUES($1, $2, $3, $4, $5, $6, $7)`,
        [
          newStore.rows[0].store_id,
          data.body.street_name,
          data.body.neighborhood,
          data.body.zip_code,
          data.body.number,
          data.body.complement,
          data.body.city,
        ],
      );
      if (storeAddress.rowCount) {
        const storePhoto = await client.query(
          `INSERT INTO store_photos(photo_store_id, url,
                    photo_type) VALUES($1,$2, 'profile')`,
          [newStore.rows[0].store_id, storeProfilePicture],
        );
        const bannerPic = await client.query(
          `INSERT INTO store_photos(photo_store_id, url,
                    photo_type) VALUES($1,$2, 'banner')`,
          [newStore.rows[0].store_id, storeBannerPicture],
        );

        await client.query("COMMIT");
        return { success: true };
      } else {
        await client.query("ROLLBACK");
        return { success: false, message: "Could not create store" };
      }
    } else {
      await client.query("ROLLBACK");
      return { success: false, message: "Could not create store" };
    }
  } catch (error) {
    console.log(error);
    await client.query("ROLLBACK");
    return { success: false, message: "Internal server error" };
  } finally {
    client.release();
  }
};

export const storeMenus = async (store_id: string) => {
  if (!store_id || store_id === "undefined") {
    return { success: false, message: "Invalid or missing store ID" };
  }
  try {
    const query = `SELECT 
                items.*, 
                item_photos.url AS item_picture_url
            FROM items
            LEFT JOIN item_photos 
            ON item_photos.item_id = items.item_id
            WHERE items.item_store_id = $1
        `;
    const items = await pool.query(query, [store_id]);
    console.log("entrou store_manus service ");
    if (items.rows.length > 0) {
      console.log(items);
      return { success: true, data: items.rows };
    } else {
      return { success: false, message: "Could not fetch store menu data" };
    }
  } catch (error: any) {
    console.error(error);
    return { success: false, message: "Internal server error" };
  }
};

export const updateStoreInfo = async (
  user_id: string,
  fields: {
    store_name?: string;
    profile_picture?: string;
    banner?: string;
  },
) => {
  try {
    const storeResult = await pool.query(
      `SELECT store_id from stores WHERE store_owner_id = $1`,
      [user_id],
    );
    if (!storeResult.rows[0])
      return { success: false, message: "Store not found", data: null };
    const storeId = storeResult.rows[0].store_id;

    const storeUpdate = buildUpdateQuery(
      "stores",
      { store_name: fields.store_name },
      "store_id",
      storeId,
    );

    if (storeUpdate) {
      await pool.query(storeUpdate.query, storeUpdate.values);
    }

    const upsertPhotos = async (
      photoUrl: string | undefined,
      photo_type: string,
    ) => {
      if (photoUrl === undefined) return;
      const updateResult = await pool.query(
        `UPDATE store_photos SET url = $1 
    WHERE photo_store_id = $2 AND photo_type = $3`,
        [photoUrl, storeId, photo_type],
      );

      if (updateResult.rowCount === 0) {
        await pool.query(
          `INSERT INTO store_photos(photo_store_id, url, 
        photo_type) VALUES($1,$2,$3)`,
          [storeId, photoUrl, photo_type],
        );
      }
    };

    await upsertPhotos(fields.profile_picture, "profile");
    await upsertPhotos(fields.banner, "banner");

    return { success: true, message: "Store updated successfully" };
  } catch (error: any) {
    console.log("Error update store ", error);
    return { success: false, message: "Internal Server Error" };
  }
};

export const getMyStoreItems = async (user_id: string) => {
  try {
    const storeId = await pool.query(
      "SELECT store_id FROM stores WHERE store_owner_id = $1",
      [user_id],
    );
    if (!storeId.rows[0].store_id)
      return { success: false, message: "Could not find store", data: null };

    const query = `
    SELECT 
        items.item_id, 
        items.item_name, 
        items.item_description, 
        items.price, 
        items.category,
        COALESCE(
            (SELECT item_photos.url 
             FROM item_photos 
             WHERE item_photos.item_id = items.item_id 
             LIMIT 1), 
            'https://res.cloudinary.com/bc7ozxpq/image/upload/v1789863668/Captura_de_tela_2026-09-19_212022.png'
        ) AS url 
    FROM items 
    WHERE items.item_store_id = $1
`;

    const menu = await pool.query(query, [storeId.rows[0].store_id]);

    if (menu.rows.length > 0) {
      return { success: true, data: menu.rows };
    } else {
      return { success: false, data: null };
    }
  } catch (error: any) {
    console.error("Error in getMyStoreItems ", error);
    return { success: false, message: "Internal server error" };
  }
}; 

export const addNewItemToMenu = async (
  user_id: string,
  item: any,
  itemPhotoUrl?: string,
) => {
  try {
    const storeResult = await pool.query(
      `SELECT store_id FROM stores 
        WHERE store_owner_id = $1`,
      [user_id],
    );
    if (storeResult.rows.length === 0) {
      return { success: false, message: "Could not find store.", data: null };
    }

    const storeId = storeResult.rows[0].store_id;

    if (!item) {
      return { success: false, message: "Item not provided", data: null };
    }

    const itemQuery = `INSERT INTO items(item_store_id, item_name, 
        item_description, price, category) VALUES($1,$2,$3,$4, 'main') RETURNING item_id`;

    const itemResult = await pool.query(itemQuery, [
      storeId,
      item.item_name,
      item.item_description,
      item.item_price,
    ]);

    const newItemId = itemResult.rows[0].item_id;
    const finalProductUrl =
      itemPhotoUrl ||
      "https://res.cloudinary.com/bc7ozxpq/image/upload/v1793658043/Copy_of_BURGER_2.png";

    const photoQuery = `INSERT INTO item_photos(item_id, url) VALUES($1,$2)`;
    await pool.query(photoQuery, [newItemId, finalProductUrl]);
    return {
      success: true,
      message: "Item added successfully",
      data: { item_id: newItemId },
    };
  } catch (error: any) {
    console.error("Error addNewItemToMenu ", error);
    return { success: false, message: "Internal server error", data: null };
  }
};

