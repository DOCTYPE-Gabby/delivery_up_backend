import pool from "../database/db";

export default async function getStores() {
    const query = `SELECT stores.store_id, stores.store_name, store_photos.url, store_photos.photo_type 
    FROM stores
    LEFT JOIN store_photos ON store_photos.photo_store_id = stores.store_id
    WHERE photo_type = 'profile';`

    const result = await pool.query(query);
     console.log('home result:  ', result)
    if (result.rowCount) {
       
        return {sucess: true, data: result}

    } else {
        return {success: false, message: 'Error', data: null}
    }

}