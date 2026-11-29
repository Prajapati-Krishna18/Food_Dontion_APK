
import {
    createDonation,
    getAvailableDonations,
    getDonationById,
    createDonationRequest,
    getDonationRequests,
    updateDonationRequestStatus,
    getMyDonations,
    getMyRequests,
    cancelDonationRequest,
    completeDonation,
    cancelDonation,
    updateDonation,
    removeDonationImage,
} from "../services/donation.service.js";

import { uploadDonationImages } from "../services/storage.service.js";

import prisma from "../config/prisma.js";

// Create donation

const createDonationController = async (req, res) => {
    let uploadedImages = [];

    try {
        const {
            title,
            description,
            category,
            quantity,
            unit,
            pickupAddress,
            preparedAt,
            expiryAt,
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !description ||
            !category ||
            quantity === undefined ||
            !unit ||
            !pickupAddress ||
            !preparedAt ||
            !expiryAt
        ) {
            return res.status(400).json({
                success: false,
                message: "All donation fields are required",
            });
        }

        // Validate quantity
        if (
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number",
            });
        }

        // Validate category
        const validCategories = [
            "COOKED_MEALS",
            "FRUITS",
            "VEGETABLES",
            "BAKERY",
            "DAIRY",
            "OTHER",
        ];

        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food category",
            });
        }

        // Validate dates
        const preparedDate = new Date(preparedAt);
        const expiryDate = new Date(expiryAt);

        if (
            Number.isNaN(preparedDate.getTime()) ||
            Number.isNaN(expiryDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid preparation or expiry date",
            });
        }

        if (
            expiryDate <= preparedDate ||
            expiryDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Expiry must be after preparation and in the future",
            });
        }

        // Upload images to Supabase Storage
        uploadedImages = await uploadDonationImages(req.files);

        // Create donation and image records together
        const donation = await prisma.donation.create({
            data: {
                title,
                description,
                category,
                quantity: Number(quantity),
                unit,
                pickupAddress,
                preparedAt: preparedDate,
                expiryAt: expiryDate,

                donor: {
                    connect: {
                        id: req.user.userId,
                    },
                },

                images: {
                    create: uploadedImages,
                },
            },

            include: {
                images: true,
                donor: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                    },
                },
            },
        });

        return res.status(201).json({
            success: true,
            message: "Donation created successfully",
            data: donation,
        });

    } catch (error) {
        console.error("Create donation error:", error);

        // Remove uploaded files if database creation fails
        if (uploadedImages.length > 0) {
            const filePaths = uploadedImages.map((image) => {
                const url = new URL(image.imageUrl);
                return decodeURIComponent(
                    url.pathname.split("/donation-images/")[1]
                );
            });

            const { error: cleanupError } = await require("../config/supabase")
                .storage
                .from("donation-images")
                .remove(filePaths);

            if (cleanupError) {
                console.error("Image cleanup error:", cleanupError);
            }
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create donation",
        });
    }
};


// Get all available donations

const getAvailableDonationsController = async (req, res) => {
    try {
        const { search, category } = req.query;

        const page = Number.parseInt(req.query.page, 10) || 1;
        const limit = Number.parseInt(req.query.limit, 10) || 10;

        // Validate pagination
        if (
            page < 1 ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be at least 1 and limit must be between 1 and 50",
            });
        }

        // Validate category
        const validCategories = [
            "COOKED_MEALS",
            "FRUITS",
            "VEGETABLES",
            "BAKERY",
            "DAIRY",
            "OTHER",
        ];

        if (category && !validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food category",
            });
        }

        // Fetch donations
        const result = await getAvailableDonations({
            search: search?.trim(),
            category,
            page,
            limit,
        });

        const { donations, total } = result;

        const totalPages = Math.ceil(total / limit);

        return res.status(200).json({
            success: true,
            message: "Available donations fetched successfully",

            count: donations.length,

            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },

            data: donations,
        });

    } catch (error) {
        console.error("Get available donations error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch available donations",
        });
    }
};


// Get donation details by ID
const getDonationByIdController = async (req, res) => {
    try {
        const { id } = req.params;

        const donation = await getDonationById(id);

        return res.status(200).json({
            success: true,
            message: "Donation details fetched successfully",
            data: donation,
        });

    } catch (error) {
        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: "Donation not found",
            });
        }

        console.error("Get donation details error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching donation details",
        });
    }
};

// Create a request for a food donation
const createDonationRequestController = async (req, res) => {
    try {
        const { donationId, message } = req.body;

        // Validate donation ID
        if (!donationId) {
            return res.status(400).json({
                success: false,
                message: "Donation ID is required",
            });
        }

        // Validate message
        if (
            message !== undefined &&
            message !== null &&
            typeof message !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Message must be a string",
            });
        }

        const donationRequest = await createDonationRequest(
            req.user.userId,
            donationId,
            message
        );

        // ========================================
        // SEND REAL-TIME NOTIFICATION TO DONOR
        // ========================================

        try {
            const io = req.app.get("io");

            const donorId = donationRequest.donation.donorId;

            if (io && donorId) {
                io.to(`user:${donorId}`).emit("new_donation_request", {
                    type: "NEW_DONATION_REQUEST",

                    title: "New Donation Request",

                    message: `${donationRequest.recipient.fullName} requested your donation: ${donationRequest.donation.title}`,

                    request: {
                        id: donationRequest.id,
                        status: donationRequest.status,
                        message: donationRequest.message,
                        createdAt: donationRequest.createdAt,
                    },

                    donation: {
                        id: donationRequest.donation.id,
                        title: donationRequest.donation.title,
                        category: donationRequest.donation.category,
                    },

                    recipient: {
                        id: donationRequest.recipient.id,
                        fullName: donationRequest.recipient.fullName,
                    },
                });

                console.log(`New donation request notification sent to donor: ${donorId}`);
            }

        } catch (socketError) {
            console.error("Socket notification error:", socketError);
        }

        // ========================================
        // SEND API RESPONSE
        // ========================================

        return res.status(201).json({
            success: true,
            message: "Donation request created successfully",
            data: donationRequest,
        });

    } catch (error) {
        const errorMessages = {
            "Donation not found": 404,
            "You cannot request your own donation": 403,
            "This donation is no longer available": 400,
            "You have already requested this donation": 409,
        };

        const statusCode = errorMessages[error.message];

        if (statusCode) {
            return res.status(statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Create donation request error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while creating donation request",
        });
    }
};

// Get all requests for a donor's donation
const getDonationRequestsController = async (req, res) => {
    try {
        const { id } = req.params;

        const requests = await getDonationRequests(
            req.user.userId,
            id
        );

        return res.status(200).json({
            success: true,
            message: "Donation requests fetched successfully",
            count: requests.length,
            data: requests,
        });

    } catch (error) {
        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: "Donation not found",
            });
        }

        console.error("Get donation requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching donation requests",
        });
    }
};

// Accept or reject a donation request
export const updateDonationRequestStatusController = async (req, res) => {
    try {
        const { donationId, requestId } = req.params;
        const { status } = req.body;

        // Validate status
        if (!["ACCEPTED", "REJECTED"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be ACCEPTED or REJECTED",
            });
        }

        const updatedRequest = await updateDonationRequestStatus(
            req.user.userId,
            donationId,
            requestId,
            status
        );

        return res.status(200).json({
            success: true,
            message: `Donation request ${status.toLowerCase()} successfully`,
            data: updatedRequest,
        });

    } catch (error) {
        const errorMessages = {
            "Donation not found": 404,
            "Donation request not found": 404,
            "This request has already been processed": 409,
        };

        const statusCode = errorMessages[error.message];

        if (statusCode) {
            return res.status(statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Update donation request error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while updating donation request",
        });
    }
};

const getMyDonationsController = async (req, res) => {
    try {
        const donations = await getMyDonations(req.user.userId);

        return res.status(200).json({
            success: true,
            message: "Your donations fetched successfully",
            count: donations.length,
            data: donations,
        });
    } catch (error) {
        console.error("Get my donations error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your donations",
        });
    }
};

const getMyRequestsController = async (req, res) => {
    try {
        const requests = await getMyRequests(req.user.userId);

        return res.status(200).json({
            success: true,
            message: "Your donation requests fetched successfully",
            count: requests.length,
            data: requests,
        });
    } catch (error) {
        console.error("Get my requests error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your donation requests",
        });
    }
};

const cancelDonationRequestController = async (req, res) => {
    try {
        const { requestId } = req.params;

        const updatedRequest = await cancelDonationRequest(
            req.user.userId,
            requestId
        );

        return res.status(200).json({
            success: true,
            message: "Donation request cancelled successfully",
            data: updatedRequest,
        });
    } catch (error) {
        console.error("Cancel donation request error:", error);

        if (error.message === "Donation request not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (error.message === "Only pending requests can be cancelled") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to cancel donation request",
        });
    }
};

const completeDonationController = async (req, res) => {
    try {
        const { id } = req.params;

        const donation = await completeDonation(
            req.user.userId,
            id
        );

        return res.status(200).json({
            success: true,
            message: "Donation completed successfully",
            data: donation,
        });
    } catch (error) {
        console.error("Complete donation error:", error);

        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (error.message === "Only accepted donations can be completed") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to complete donation",
        });
    }
};

const cancelDonationController = async (req, res) => {
    try {
        const { id } = req.params;

        const donation = await cancelDonation(
            req.user.userId,
            id
        );

        return res.status(200).json({
            success: true,
            message: "Donation cancelled successfully",
            data: donation,
        });
    } catch (error) {
        console.error("Cancel donation error:", error);

        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (error.message === "Only available donations can be cancelled") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to cancel donation",
        });
    }
};


const updateDonationController = async (req, res) => {
    let uploadedImages = [];

    try {
        const { id } = req.params;

        const {
            title,
            description,
            category,
            quantity,
            unit,
            pickupAddress,
            preparedAt,
            expiryAt,
        } = req.body;

        // Validate required fields
        if (
            !title ||
            !description ||
            !category ||
            quantity === undefined ||
            !unit ||
            !pickupAddress ||
            !preparedAt ||
            !expiryAt
        ) {
            return res.status(400).json({
                success: false,
                message: "All donation fields are required",
            });
        }

        // Validate quantity
        if (
            !Number.isFinite(Number(quantity)) ||
            Number(quantity) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number",
            });
        }

        // Validate category
        const validCategories = [
            "COOKED_MEALS",
            "FRUITS",
            "VEGETABLES",
            "BAKERY",
            "DAIRY",
            "OTHER",
        ];

        if (!validCategories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food category",
            });
        }

        // Validate dates
        const preparedDate = new Date(preparedAt);
        const expiryDate = new Date(expiryAt);

        if (
            Number.isNaN(preparedDate.getTime()) ||
            Number.isNaN(expiryDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid preparation or expiry date",
            });
        }

        if (
            expiryDate <= preparedDate ||
            expiryDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Expiry must be after preparation and in the future",
            });
        }

        // Upload new images to Supabase
        uploadedImages = await uploadDonationImages(req.files);

        // Update donation and add new image records
        const donation = await updateDonation(
            req.user.userId,
            id,
            {
                title,
                description,
                category,
                quantity: Number(quantity),
                unit,
                pickupAddress,
                preparedAt: preparedDate,
                expiryAt: expiryDate,
            },
            uploadedImages
        );

        return res.status(200).json({
            success: true,
            message: "Donation updated successfully",
            data: donation,
        });

    } catch (error) {
        console.error("Update donation error:", error);

        // Clean up uploaded images if the database update fails
        if (uploadedImages.length > 0) {
            const filePaths = uploadedImages.map((image) => {
                const url = new URL(image.imageUrl);

                return decodeURIComponent(
                    url.pathname.split("/donation-images/")[1]
                );
            });

            const supabase = require("../config/supabase");

            const { error: cleanupError } = await supabase.storage
                .from("donation-images")
                .remove(filePaths);

            if (cleanupError) {
                console.error("Image cleanup error:", cleanupError);
            }
        }

        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (
            error.message === "Only available donations can be updated"
        ) {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update donation",
        });
    }
};


const removeDonationImageController = async (req, res) => {
    try {
        const { donationId, imageId } = req.params;

        const result = await removeDonationImage(
            req.user.userId,
            donationId,
            imageId
        );

        return res.status(200).json({
            success: true,
            message: "Donation image deleted successfully",
            data: result,
        });

    } catch (error) {
        console.error("Remove donation image error:", error);

        if (error.message === "Donation not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        if (error.message === "Donation image not found") {
            return res.status(404).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to delete donation image",
        });
    }
};


export {
    createDonationController,
    getAvailableDonationsController,
    getDonationByIdController,
    createDonationRequestController,
    getDonationRequestsController,
    getMyDonationsController,
    getMyRequestsController,
    cancelDonationRequestController,
    completeDonationController,
    cancelDonationController,
    updateDonationController,
    removeDonationImageController
};

