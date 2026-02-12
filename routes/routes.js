import express from "express";
import multer from "multer";

// Controllers
import {
  addProduct,
  deleteproduct,
  getProducts,
  updatedstatus,
  updateproducts,
} from "../controller/productController.js";

import {
  addcategory,
  addsubcategory,
  deleteCategory,
  deleteSubCategory,
  editCategory,
  gesubtCategories,
  getAllSubtCategories,
  getCategories,
  getCategoriesWithSubcategories,
} from "../controller/category.js";

import { placeOrder } from "../controller/order.js";
import {
  getOrderDetails,
  getOrdersByUser,
} from "../controller/orderController.js";


// Middleware
import { requireSignIn } from "../middleware/auth.middleware.js";
import {
  addAddress,
  updateAddress,
  getUserAddresses,
  deleteAddress,
} from "../controller/addressController.js";


const router = express.Router();

/* =========================
   MULTER CONFIG
========================= */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* =========================
   PRODUCT ROUTES
========================= */
router.post("/addProducts", upload.array("images", 5), addProduct);
router.post("/updateProduct", upload.array("images", 5), updateproducts);
router.post("/getProducts", getProducts);
router.post("/updateStatus", updatedstatus);
router.post("/deleteproduct", deleteproduct);


/* =========================
   CATEGORY ROUTES
========================= */
router.post("/addcategory", upload.array("images", 5), addcategory);
router.post("/editcategory", upload.array("images", 5), editCategory);
router.post("/addsubcategory", upload.array("images", 5), addsubcategory);
router.get("/categories", getCategories);
router.post("/subcategories", gesubtCategories);
router.get("/allSubcategories", getAllSubtCategories);
router.post("/deletecategory", deleteCategory);
router.post("/deletesubcategory", deleteSubCategory);
router.get("/category/all", getCategoriesWithSubcategories);

/* =========================
   ORDER ROUTES
========================= */
router.post("/orders", requireSignIn, placeOrder);
router.post("/orders/user", requireSignIn, getOrdersByUser);
router.post("/orders/details", requireSignIn, getOrderDetails);

/* =========================
   ADDRESS ROUTES
========================= */

router.get("/addresses", requireSignIn, getUserAddresses);
router.post("/addresses", requireSignIn, addAddress);
router.put("/addresses/:id", requireSignIn, updateAddress);
router.delete("/addresses/:id", requireSignIn, deleteAddress);
export default router;
