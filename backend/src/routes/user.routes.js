const express = require("express");

const {
    getProfileController,
    updateProfileController,
} = require("../controllers/user.controller");

const { authenticateUser } = require("../middlewares/auth.middleware");

const router = express.Router();

// Get logged-in user's profile
router.get(
    "/profile",
    authenticateUser,
    getProfileController
);

// Update logged-in user's profile
router.put(
    "/profile",
    authenticateUser,
    updateProfileController
);

module.exports = router;