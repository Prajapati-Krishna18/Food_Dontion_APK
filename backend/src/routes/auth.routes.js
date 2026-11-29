
const express = require("express");

const {
    registerController,
    loginController,
    forgotPasswordController,
    resetPasswordController,
} = require("../controllers/auth.controller");

const router = express.Router();

// Registration API
router.post("/register", registerController);

// Login API
router.post("/login", loginController);

// Forgot password API
router.post("/forgot-password", forgotPasswordController);

// Reset password API
router.post("/reset-password", resetPasswordController);

module.exports = router;
