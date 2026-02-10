import { db } from "../config/db.js";

export const placeOrder = async (req, res) => {
  try {
    const userId = req.user.id; 
    const { address_id, items, total } = req.body;

    if (!address_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order data",
      });
    }

    // ✅ Validate address belongs to user
    const [[address]] = await db.query(
      `SELECT id FROM user_addresses 
       WHERE id = ? AND user_id = ? AND deleted_at IS NULL`,
      [address_id, userId]
    );

    if (!address) {
      return res.status(403).json({
        success: false,
        message: "Invalid address",
      });
    }

    // ✅ Create order
    const [orderResult] = await db.query(
      `INSERT INTO orders (user_id, address_id, total, current_status)
       VALUES (?, ?, ?, 'Placed')`,
      [userId, address_id, total]
    );

    const orderId = orderResult.insertId;

    // ✅ Insert order items
    for (const item of items) {
      await db.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    res.json({
      success: true,
      message: "Order placed successfully",
      order_id: orderId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to place order",
    });
  }
};
