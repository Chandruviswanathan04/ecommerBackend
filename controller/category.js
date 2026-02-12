import { db } from "../config/db.js";
import fs from "fs";
import path from "path";

export const addcategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `${file.filename}`);
    }

    // For now, let's just store the first image in the "image" column
    const [result] = await db.query(
      "INSERT INTO categories (name, image) VALUES (?, ?)",
      [name, imagePaths[0] || null]
    );

    return res.status(200).json({
      message: "Category added successfully",
      category_id: result.insertId,
      uploaded_images: imagePaths, // send all filenames back if needed
    });
  } catch (error) {
    console.error("Error adding category:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const editCategory = async (req, res) => {
  try {
    const { id, name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    // If image uploaded, multer stores it in req.file
    let imagePaths = null;
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `${file.filename}`);
    }

    // Build dynamic SQL
    let sql = "UPDATE categories SET name = ?";
    let values = [name];

    // if (imagePaths[0]) {
    //   sql += ", image = ?";
    //   values.push(imagePaths[0]);
    // }

    sql += " WHERE id = ?";
    values.push(id);
    console.log(sql, values);
    const [result] = await db.query(sql, values);

    return res.status(200).json({
      message: "Category updated successfully",
      updated: result.affectedRows,
    });
  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const editsubCategory = async (req, res) => {
  try {
    const { id, name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    // If image uploaded, multer stores it in req.file
    let imagePaths = null;
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `${file.filename}`);
    }

    // Build dynamic SQL
    let sql = "UPDATE subcategories SET name = ?";
    let values = [name];

    if (imagePaths[0]) {
      sql += ", image = ?";
      values.push(imagePaths[0]);
    }

    sql += " WHERE id = ?";
    values.push(id);
    console.log(sql, values);
    const [result] = await db.query(sql, values);

    return res.status(200).json({
      message: "subCategory updated successfully",
      updated: result.affectedRows,
    });
  } catch (error) {
    console.error("Error updating subcategory:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const addsubcategory = async (req, res) => {
  try {
    const { name, category_id } = req.body;
    console.log("category_id ==", category_id);
    if ((!name, !category_id)) {
      return res
        .status(400)
        .json({ message: " name & Category_id  is required" });
    }
    const [categoryCheck] = await db.query(
      "SELECT * FROM categories WHERE id = ?",
      [category_id]
    );

    if (categoryCheck.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }
    let imagePaths = [];
    if (req.files && req.files.length > 0) {
      imagePaths = req.files.map((file) => `${file.filename}`);
    }

    // For now, let's just store the first image in the "image" column
    const [result] = await db.query(
      "INSERT INTO subcategories (category_id,name, image) VALUES (?, ?, ?)",
      [category_id, name, imagePaths[0] || null]
    );

    return res.status(201).json({
      message: "Subcategory added successfully",
      subcategory_id: result.insertId,
    });
  } catch (error) {
    console.error("Error adding subcategory:", error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const getCategoriesWithSubcategories = async (req, res) => {
  try {
    const [categories] = await db.query(`
SELECT 
  c.id AS category_id,
  c.name AS category_name,
  c.image AS image,
  c.deleted_at AS softDelete,
  sc.id AS subcategory_id,
  sc.name AS subcategory_name,
  sc.image As Image
FROM categories c
LEFT JOIN subcategories sc  
  ON sc.category_id = c.id 
  AND sc.deleted_at IS NULL
WHERE c.deleted_at IS NULL
ORDER BY c.id;


    `);

    const updatedrow = categories.map((item) => ({
      ...item,
      image: `${process.env.ASSET_URL}/${item.image}`,
    }));

    // Group by category
    const formattedData = updatedrow.reduce((acc, row) => {
      let category = acc.find((c) => c.category_id === row.category_id);

      if (!category) {
        category = {
          category_id: row.category_id,
          category_name: row.category_name,
          image: row.image,
          subcategories: [],
        };
        acc.push(category);
      }

      if (row.subcategory_id) {
        category.subcategories.push({
          subcategory_id: row.subcategory_id,
          subcategory_name: row.subcategory_name,
          subcategories_image: row.Image,
        });
      }

      return acc;
    }, []);

    res.status(200).json(formattedData);
  } catch (err) {
    console.error("Error fetching categories:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getCategories = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM categories  where deleted_at is null ORDER BY id DESC   "
    );

    for (const row of rows) {
      row.image = `${process.env.ASSET_URL}/${row.image}`
    }

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const gesubtCategories = async (req, res) => {
  try {
    const { category_id } = req.body;
    console.log("id :>> ", category_id);
    const [rows] = await db.query(
      "SELECT * FROM subcategories WHERE  deleted_at is null and category_id = ? ORDER BY id DESC",
      [category_id]
    );
        for (const row of rows) {
      row.image = `${process.env.ASSET_URL}/${row.image}`
    }
    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllSubtCategories = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM subcategories WHERE  deleted_at is null ORDER BY id DESC",
      []
    );
        for (const row of rows) {
      row.image = `${process.env.ASSET_URL}/${row.image}`
    }
    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.body;

    console.log("id :>> ", id);
    // Check if category exists
    const [rows] = await db.query("SELECT * FROM categories WHERE id = ?", [
      id,
    ]);

    console.log("rows :>> ", rows);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Category not found" });
    }

    // const imagePath = rows[0].image;

    // // Delete image file
    // if (imagePath) {
    //   const filePath = path.join("uploads", imagePath);
    //   if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    // }

    // Now delete category
    await db.query("update categories set deleted_at=now() WHERE id = ?", [id]);

    return res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.body;
    console.log("id :>> ", id);

    // Check if subcategory exists
    // const [rows] = await db.query(
    //   "SELECT image FROM subcategories WHERE id = ?",
    //   [id]
    // );

    // if (rows.length === 0) {
    //   return res.status(404).json({ message: "subCategory not found" });
    // }

    // const imagePath = rows[0].image;

    // // Delete image file
    // if (imagePath) {
    //   const filePath = path.join("uploads", imagePath);
    //   if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    // }

    // Delete subcategories first
    await db.query(`UPDATE subcategories SET deleted_at = NOW() WHERE id = ?`, [
      id,
    ]);

    return res
      .status(200)
      .json({ message: "subCategory deleted successfully" });
  } catch (error) {
    console.error("Error deleting subcategory:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


