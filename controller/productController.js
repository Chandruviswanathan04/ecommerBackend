import { db } from "../config/db.js";
import path from "path"
import fs from "fs"

export const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category_id,
      subcategory_id,
      status,
      admin_id,
    } = req.body;

    if (!name || !price || !category_id || !subcategory_id) {
      return res.status(400).json({
        success: false,
        message: "Name, price , category, subcategory_id are required",
      });
    }

    const [productResult] = await db.query(
      `INSERT INTO products 
      (name, description, price, category_id, subcategory_id, status, admin_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        description || null,
        price,
        category_id,
        subcategory_id,
        status || "active",
        admin_id || 0,
      ]
    );
    const productId = productResult.insertId;
    // Insert images if uploaded
    if (req.files && req.files.length > 0) {
      const imageValues = req.files.map((file) => [productId, file.filename]); // or file.path if you want full path
      await db.query(
        "INSERT INTO product_images (product_id, image_url) VALUES ?",
        [imageValues]
      );
    }

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      productId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

export const getProducts = async (req, res) => {
  try {
    let {search,subcategory_id,product_id} = req.body;
     console.log(subcategory_id,product_id);

     let params = [];

     if (search) {
      params.push(`%${search}%`)
     }
     if (subcategory_id) {
      params.push(subcategory_id)
     }
     if (product_id) {
      params.push(product_id)
     }
    const [rows] = await db.query(
      `SELECT 
    p.id,
    p.name,
    p.description,
    p.price,
    p.category_id,
    c.name AS category_name,
    p.subcategory_id,
    s.name AS subcategory_name,
    p.status,
    p.admin_id,
    GROUP_CONCAT(pi.image_url) AS images,
       GROUP_CONCAT(pi.id) AS imagesIds

FROM products p
LEFT JOIN product_images pi 
       ON pi.product_id = p.id
LEFT JOIN categories c
       ON c.id = p.category_id
LEFT JOIN subcategories s
       ON s.id = p.subcategory_id
       WHERE 1 = 1 
       ${search ? "AND  p.name LIKE ?":""}
       ${subcategory_id ? "AND  p.subcategory_id = ?":""}
       ${product_id ? "AND  p.id = ?":""}
GROUP BY 
    p.id,
    p.name,
    p.description,
    p.price,
    p.category_id,
    c.name,
    p.subcategory_id,
    s.name,
    p.status,
    p.admin_id;

`
   ,params );
   
    console.log("object", rows);
    const products = rows.map((p) => {
      const imageUrls = p.images ? p.images.split(",") : [];
      const imageIds = p.imagesIds ? p.imagesIds.split(",") : [];

      // Build object array: [{ id, url }]
      const imageObjects = imageIds.map((id, index) => ({
        id: Number(id),
        url: `${process.env.ASSET_URL}/${imageUrls[index]}`,
      }));

      return {
        ...p,
        images: imageObjects,
      };
    });

    res.status(200).json({
      success: true,
      products: products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
};

export const updateproducts = async (req, res) => {
  try {
    const {
      product_id,
      id,
      name,
      description,
      price,
      category_id,
      subcategory_id,
      status,
      oldid,
    } = req.body;
    console.log("oldid", oldid);
    if (!product_id) {
      return res.status(400).json({ message: "Product ID is required" });
    }
    console.log(name);
    await db.query(
      `UPDATE products 
       SET name=?, description=?, price=?, category_id=?, subcategory_id=?, status=?
       WHERE id=?`,
      [
        name,
        description,
        price,
        category_id,
        subcategory_id,
        status || 1,
        product_id,
      ]
    );
    let imageValues;
    if (req.files && req.files.length > 0) {
      imageValues = req.files.map((img) => [product_id, `/${img.filename}`]);
    }

    const ids = oldid ? oldid.split(",").map((id) => Number(id)) : [];
    if (ids && ids.length > 0) {
      const placeholders = ids.map(() => "?").join(",");

      await db.query(
        `DELETE FROM product_images 
     WHERE product_id = ? 
     AND id NOT IN (${placeholders})`,
        [product_id, ...ids]
      );
    }

    if (imageValues && imageValues.length > 0) {
      await db.query(
        `INSERT INTO product_images (product_id, image_url) VALUES ?`,
        [imageValues]
      );
    }

    return res.status(200).json({ message: "Product updated successfully!" });
  } catch (error) {
    console.log(error);
  }
};

export const deleteproduct = async (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, message: "Product ID is required" });
  }

  try {
    // 1. Get image URLs to delete from folder
    const [imgs] = await db.query(
      "SELECT image_url FROM product_images WHERE product_id = ?",
      [id]
    );

    // 2. Delete images from table
    await db.query("DELETE FROM product_images WHERE product_id = ?", [id]);

    // 3. Delete product
    const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // 4. Delete files from uploads folder
    imgs.forEach(img => {
      const filePath = path.join(process.cwd(), "uploads", img.image_url.replace("/", ""));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    });

    return res.json({ success: true, message: "Product deleted successfully" });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Delete failed" });
  }
};

export const updatedstatus = async (req, res) => {
  try {
    const { product_id, status } = req.body;

    if (!product_id || !status) {
      return res
        .status(400)
        .json({ message: "Product ID and status required" });
    }
    await db.query(`UPDATE products SET status = ? WHERE id = ?`, [
      status,
      product_id,
    ]);
    return res.json({ message: "Status updated successfully!" });
  } catch (error) {
    console.error(err);
    return res.status(500).json({ message: "Server Error" });
  }
};



