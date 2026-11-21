
const cron = require("node-cron");

const {
    markExpiredDonations,
} = require("../services/donation.service");

// Function to execute the expiry check
const runDonationExpiryCheck = async () => {
    try {
        console.log("Checking expired donations...");

        const result = await markExpiredDonations();

        console.log("Donation expiry check completed:", result);
    } catch (error) {
        console.error(
            "Donation expiry check failed:",
            error.message
        );
    }
};

// Start scheduler
const startDonationExpiryJob = () => {

    // Run immediately when the server starts
    runDonationExpiryCheck();

    // Run again every hour
    cron.schedule("0 * * * *", async () => {
        await runDonationExpiryCheck();
    });

    console.log("Donation expiry job scheduled successfully");
};

module.exports = startDonationExpiryJob;
