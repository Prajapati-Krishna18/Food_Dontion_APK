require("dotenv").config();

const { io } = require("socket.io-client");

const donorToken = process.env.DONOR_TEST_TOKEN;

if (!donorToken) {
    console.error("DONOR_TEST_TOKEN is missing from .env");
    process.exit(1);
}

const socket = io("http://192.168.1.125:5000", {
    auth: {
        token: donorToken,
    },
});

socket.on("connect", () => {
    console.log("Donor connected to Socket.IO successfully!");
    console.log("Waiting for new donation requests...");
});

socket.on("connect_error", (error) => {
    console.error("Socket connection failed:", error.message);
});

socket.on("new_donation_request", (notification) => {
    console.log("\n========== NEW DONATION REQUEST ==========");

    console.log(JSON.stringify(notification, null, 2));

    console.log("==========================================\n");
});

socket.on("disconnect", (reason) => {
    console.log("Donor disconnected:", reason);
});

process.on("SIGINT", () => {
    console.log("\nClosing Socket.IO test connection...");
    socket.disconnect();
    process.exit(0);
});