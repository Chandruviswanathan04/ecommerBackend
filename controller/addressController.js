import { db } from "../config/db.js";

/* =========================
   GET USER ADDRESSES
========================= */
export const getUserAddresses = async (req, res) => {
  try {
    const userId = req.user.id;

    const [addresses] = await db.query(
      `SELECT 
        id,
        address_line1,
        address_line2,
        city,
        state,
        pincode,
        country
       FROM user_addresses
       WHERE user_id = ? and deleted_at is null
       
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch addresses",
    });
  }
};

/* =========================
   ADD NEW ADDRESS (MAX 3)
========================= */
export const addAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      address_line1,
      address_line2,
      city,
      state,
      pincode,
      country = "India",
    } = req.body;

    const [[{ count }]] = await db.query(
      "SELECT COUNT(*) AS count FROM user_addresses WHERE user_id = ? and deleted_at is null",
      [userId]
    );

    if (count >= 3) {
      return res.status(400).json({
        success: false,
        message: "Maximum 3 addresses allowed",
      });
    }

    await db.query(
      `INSERT INTO user_addresses
       (user_id, address_line1, address_line2, city, state, pincode, country)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        address_line1,
        address_line2 || "",
        city,
        state,
        pincode,
        country,
      ]
    );

    res.json({
      success: true,
      message: "Address added successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to add address",
    });
  }
};

/* =========================
   UPDATE ADDRESS
========================= */
export const updateAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const {
      address_line1,
      address_line2,
      city,
      state,
      pincode,
    } = req.body;

    await db.query(
      `UPDATE user_addresses
       SET address_line1 = ?, address_line2 = ?, city = ?, state = ?, pincode = ?
       WHERE id = ? AND user_id = ?`,
      [
        address_line1,
        address_line2 || "",
        city,
        state,
        pincode,
        id,
        userId,
      ]
    );

    res.json({
      success: true,
      message: "Address updated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to update address",
    });
  }
};
/* =========================
   DELETE ADDRESS (SOFT)
========================= */
export const deleteAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await db.query(
      `UPDATE user_addresses 
       SET deleted_at = NOW()
       WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    res.json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to delete address",
    });
  }
};
