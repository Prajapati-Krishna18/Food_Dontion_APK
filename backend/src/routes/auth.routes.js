
const express = require("express");

const {
    registerController,
    loginController,
} = require("../controllers/auth.controller");

const router = express.Router();

// Registration API
router.post("/register", registerController);

// Login API
router.post("/login", loginController);

module.exports = router;
