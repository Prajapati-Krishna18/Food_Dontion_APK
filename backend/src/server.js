require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const { prisma, pool } = require("./config/database");

const initializeSocket = require("./config/socket");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const donationRoutes = require("./routes/donation.routes");
const notificationRoutes = require("./routes/notification.routes");
const startDonationExpiryJob = require("./jobs/donation-expiry.job");

const app = express();

const PORT = process.env.PORT || 4000;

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
app.use("/api/notifications", notificationRoutes);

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
// HTTP SERVER + SOCKET.IO
// ========================================

const httpServer = http.createServer(app);

const io = initializeSocket(httpServer);

// Make Socket.IO accessible inside controllers
app.set("io", io);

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

        // Start HTTP + Socket.IO server
        httpServer.listen(PORT, () => {
            console.log(`FoodShare server running on port ${PORT}`);
            console.log("Socket.IO initialized successfully!");
        });

    } catch (error) {
        console.error("Database connection failed:", error);

        await prisma.$disconnect();
        await pool.end();

        process.exit(1);
    }
};

startServer();