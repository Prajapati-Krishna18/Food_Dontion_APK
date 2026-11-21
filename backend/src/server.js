
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { prisma, pool } = require("./config/database");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const donationRoutes = require("./routes/donation.routes");

const startDonationExpiryJob = require("./jobs/donation-expiry.job");

const app = express();

const PORT = process.env.PORT || 5000;

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors());
app.use(express.json());

// ========================================
// ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/donations", donationRoutes);

// ========================================
// TEST API
// ========================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to FoodShare API!",
    });
});

// ========================================
// START SERVER
// ========================================

const startServer = async () => {
    try {
        // Connect PostgreSQL
        await prisma.$connect();

        console.log("PostgreSQL connected successfully!");

        // Start automatic donation expiry scheduler
        startDonationExpiryJob();

        // Start Express server
        app.listen(PORT, () => {
            console.log(`FoodShare server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);

        await prisma.$disconnect();
        await pool.end();

        process.exit(1);
    }
};

startServer();
