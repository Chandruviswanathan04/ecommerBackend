import { db } from "../config/db.js";

export const getOrdersByUser = async (req, res) => {
  try {
    const { user_id } = req.body;

    const [orders] = await db.query(
      `SELECT 
        o.id,
        o.total,
        o.payment_status,
        o.current_status,
        o.created_at,

        -- preview image
        (
          SELECT pi.image_url
          FROM order_items oi
          JOIN product_images pi ON pi.product_id = oi.product_id
          WHERE oi.order_id = o.id
          LIMIT 1
        ) AS preview_image

       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [user_id]
    );

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

export const getOrderDetails = async (req, res) => {
  const { order_id } = req.body;

  // 1️⃣ Order exists check
  const [[order]] = await db.query(
    `SELECT * FROM orders WHERE id = ?`,
    [order_id]
  );

  // 2️⃣ Fetch order items
const [items] = await db.query(
  `SELECT 
    oi.quantity,
    oi.price,
    p.name,
    pi.image_url
   FROM order_items oi
   JOIN products p ON p.id = oi.product_id
   LEFT JOIN product_images pi ON pi.product_id = p.id
   WHERE oi.order_id = ?
   GROUP BY oi.product_id`,
  [order_id]
);


  res.json({ success: true, order, items });
};



