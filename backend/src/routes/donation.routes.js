const express = require("express");

const {
    createDonationController,
    getAvailableDonationsController,
    getDonationByIdController,
    createDonationRequestController,
    getDonationRequestsController,
    updateDonationRequestStatusController,
    getMyDonationsController,
    getMyRequestsController,
    cancelDonationRequestController,
    completeDonationController,
    cancelDonationController,
    updateDonationController,
    removeDonationImageController
} = require("../controllers/donation.controller");

const upload = require("../middlewares/upload.middleware");

const {
    authenticateUser,
    authorizeRoles,
} = require("../middlewares/auth.middleware");

const router = express.Router();

// Get all available donations
router.get(
    "/",
    authenticateUser,
    getAvailableDonationsController
);

// Get all donations created by the logged-in donor
router.get(
    "/my-donations",
    authenticateUser,
    authorizeRoles("DONOR"),
    getMyDonationsController
);

// Get all requests made by the logged-in recipient
router.get(
    "/my-requests",
    authenticateUser,
    authorizeRoles("RECIPIENT"),
    getMyRequestsController
);

// Cancel a pending donation request (RECIPIENT only)
router.patch(
    "/requests/:requestId/cancel",
    authenticateUser,
    authorizeRoles("RECIPIENT"),
    cancelDonationRequestController
);

// Get donation details by ID
router.get(
    "/:id",
    authenticateUser,
    getDonationByIdController
);

// Get requests for a donor's donation (DONOR only)
router.get(
    "/:id/requests",
    authenticateUser,
    authorizeRoles("DONOR"),
    getDonationRequestsController
);

// Create donation with multiple images (DONOR only)
router.post(
    "/",
    authenticateUser,
    authorizeRoles("DONOR"),
    upload.array("images", 5),
    createDonationController
);

// Request an available food donation (RECIPIENT only)
router.post(
    "/:id/requests",
    authenticateUser,
    authorizeRoles("RECIPIENT"),
    (req, res, next) => {
        req.body.donationId = req.params.id;
        next();
    },
    createDonationRequestController
);

// Accept or reject a donation request (DONOR only)
router.patch(
    "/:donationId/requests/:requestId/status",
    authenticateUser,
    authorizeRoles("DONOR"),
    updateDonationRequestStatusController
);

// Mark an accepted donation as completed (DONOR only)
router.patch(
    "/:id/complete",
    authenticateUser,
    authorizeRoles("DONOR"),
    completeDonationController
);

// Cancel an available donation (DONOR only)
router.patch(
    "/:id/cancel",
    authenticateUser,
    authorizeRoles("DONOR"),
    cancelDonationController
);

// Update donation details and add new images (DONOR only)
router.put(
    "/:id",
    authenticateUser,
    authorizeRoles("DONOR"),
    upload.array("images", 5),
    updateDonationController
);

router.delete(
    "/:id/images/:imageId",
    authenticateUser,
    authorizeRoles("DONOR"),
    (req, res, next) => {
        req.params.donationId = req.params.id;
        next();
    },
    removeDonationImageController
);

module.exports = router;