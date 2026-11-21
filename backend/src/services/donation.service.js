import prisma from "../config/prisma.js";
import { deleteDonationImage } from "./storage.service.js";

// Create a new food donation
const createDonation = async (donorId, donationData) => {
    const {
        title,
        description,
        category,
        quantity,
        unit,
        pickupAddress,
        preparedAt,
        expiryAt,
        images,
    } = donationData;

    const donation = await prisma.donation.create({
        data: {
            title,
            description,
            category,
            quantity: Number(quantity),
            unit,
            pickupAddress,
            preparedAt: new Date(preparedAt),
            expiryAt: new Date(expiryAt),

            donor: {
                connect: {
                    id: donorId,
                },
            },

            images: {
                create: (images || []).map((imageUrl) => ({
                    imageUrl,
                })),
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

    return donation;
};


const getAvailableDonations = async (filters = {}) => {
    const { search, category, page = 1, limit = 10 } = filters;

    const skip = (page - 1) * limit;

    // Common conditions for filtering donations
    const where = {
        status: "AVAILABLE",
        expiryAt: {
            gt: new Date(),
        },

        ...(category && {
            category,
        }),

        ...(search && {
            OR: [
                {
                    title: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
                {
                    description: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
                {
                    pickupAddress: {
                        contains: search,
                        mode: "insensitive",
                    },
                },
            ],
        }),
    };

    // Fetch donations and total matching count together
    const [donations, total] = await prisma.$transaction([
        prisma.donation.findMany({
            where,

            include: {
                images: true,
                donor: {
                    select: {
                        id: true,
                        fullName: true,
                        phone: true,
                    },
                },
            },

            orderBy: {
                createdAt: "desc",
            },

            skip,
            take: limit,
        }),

        prisma.donation.count({
            where,
        }),
    ]);

    return {
        donations,
        total,
    };
};

// Get donation details by ID
const getDonationById = async (donationId) => {
    const donation = await prisma.donation.findUnique({
        where: {
            id: donationId,
        },

        include: {
            images: true,

            donor: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                },
            },
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    return donation;
};

// Create a request for a food donation
const createDonationRequest = async (recipientId, donationId, message) => {

    // 1. Check whether the donation exists
    const donation = await prisma.donation.findUnique({
        where: {
            id: donationId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    // 2. Check whether the user is requesting their own donation
    if (donation.donorId === recipientId) {
        throw new Error("You cannot request your own donation");
    }

    // 3. Check whether the donation is available
    if (
        donation.status !== "AVAILABLE" ||
        donation.expiryAt <= new Date()
    ) {
        throw new Error("This donation is no longer available");
    }

    // 4. Check whether the recipient has already requested it
    const existingRequest = await prisma.donationRequest.findUnique({
        where: {
            donationId_recipientId: {
                donationId,
                recipientId,
            },
        },
    });

    if (existingRequest) {
        throw new Error("You have already requested this donation");
    }

    // 5. Create the donation request
    const donationRequest = await prisma.donationRequest.create({
        data: {
            message: message || null,

            donation: {
                connect: {
                    id: donationId,
                },
            },

            recipient: {
                connect: {
                    id: recipientId,
                },
            },
        },

        include: {
            donation: {
                include: {
                    images: true,
                },
            },

            recipient: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                },
            },
        },
    });

    return donationRequest;
};

// Get all requests for a donor's donation
const getDonationRequests = async (donorId, donationId) => {

    // 1. Check whether the donation belongs to this donor
    const donation = await prisma.donation.findFirst({
        where: {
            id: donationId,
            donorId: donorId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    // 2. Fetch all requests for this donation
    const requests = await prisma.donationRequest.findMany({
        where: {
            donationId: donationId,
        },

        include: {
            recipient: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                },
            },
        },

        orderBy: {
            createdAt: "desc",
        },
    });

    return requests;
};

// Update donation request status
const updateDonationRequestStatus = async (
    donorId,
    donationId,
    requestId,
    status
) => {
    return await prisma.$transaction(async (tx) => {

        // 1. Check whether the donation belongs to this donor
        const donation = await tx.donation.findFirst({
            where: {
                id: donationId,
                donorId: donorId,
            },
        });

        if (!donation) {
            throw new Error("Donation not found");
        }

        // 2. Check whether the request belongs to this donation
        const donationRequest = await tx.donationRequest.findFirst({
            where: {
                id: requestId,
                donationId: donationId,
            },
        });

        if (!donationRequest) {
            throw new Error("Donation request not found");
        }

        // 3. Check whether the request is pending
        if (donationRequest.status !== "PENDING") {
            throw new Error("This request has already been processed");
        }

        // 4. Handle acceptance
        if (status === "ACCEPTED") {

            // Only one recipient can be accepted
            const donationUpdated = await tx.donation.updateMany({
                where: {
                    id: donationId,
                    donorId: donorId,
                    status: "AVAILABLE",
                    expiryAt: {
                        gt: new Date(),
                    },
                },

                data: {
                    status: "ACCEPTED",
                },
            });

            if (donationUpdated.count === 0) {
                throw new Error("Donation is no longer available");
            }

            // Reject all other pending requests
            await tx.donationRequest.updateMany({
                where: {
                    donationId: donationId,
                    id: {
                        not: requestId,
                    },
                    status: "PENDING",
                },

                data: {
                    status: "REJECTED",
                },
            });
        }

        // 5. Update the selected request
        const updatedRequest = await tx.donationRequest.update({
            where: {
                id: requestId,
            },

            data: {
                status: status,
            },

            include: {
                recipient: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        phone: true,
                    },
                },

                donation: true,
            },
        });

        return updatedRequest;
    });
};

const getMyDonations = async (donorId) => {
    const donations = await prisma.donation.findMany({
        where: {
            donorId,
        },
        include: {
            images: true,
            requests: {
                include: {
                    recipient: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return donations;
};

const getMyRequests = async (recipientId) => {
    const requests = await prisma.donationRequest.findMany({
        where: {
            recipientId,
        },
        include: {
            donation: {
                include: {
                    images: true,
                    donor: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            phone: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return requests;
};

const cancelDonationRequest = async (recipientId, requestId) => {
    const request = await prisma.donationRequest.findFirst({
        where: {
            id: requestId,
            recipientId,
        },
    });

    if (!request) {
        throw new Error("Donation request not found");
    }

    if (request.status !== "PENDING") {
        throw new Error("Only pending requests can be cancelled");
    }

    const updatedRequest = await prisma.donationRequest.update({
        where: {
            id: requestId,
        },
        data: {
            status: "CANCELLED",
        },
        include: {
            donation: true,
        },
    });

    return updatedRequest;
};

const completeDonation = async (donorId, donationId) => {
    const donation = await prisma.donation.findFirst({
        where: {
            id: donationId,
            donorId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    if (donation.status !== "ACCEPTED") {
        throw new Error("Only accepted donations can be completed");
    }

    const updatedDonation = await prisma.donation.update({
        where: {
            id: donationId,
        },
        data: {
            status: "COMPLETED",
        },
        include: {
            images: true,
            requests: true,
        },
    });

    return updatedDonation;
};

const cancelDonation = async (donorId, donationId) => {
    const donation = await prisma.donation.findFirst({
        where: {
            id: donationId,
            donorId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    if (donation.status !== "AVAILABLE") {
        throw new Error("Only available donations can be cancelled");
    }

    const updatedDonation = await prisma.donation.update({
        where: {
            id: donationId,
        },
        data: {
            status: "CANCELLED",
        },
        include: {
            images: true,
            requests: true,
        },
    });

    return updatedDonation;
};


const updateDonation = async (
    donorId,
    donationId,
    donationData,
    images = []
) => {
    const donation = await prisma.donation.findFirst({
        where: {
            id: donationId,
            donorId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    if (donation.status !== "AVAILABLE") {
        throw new Error("Only available donations can be updated");
    }

    const updatedDonation = await prisma.donation.update({
        where: {
            id: donationId,
        },

        data: {
            title: donationData.title,
            description: donationData.description,
            category: donationData.category,
            quantity: donationData.quantity,
            unit: donationData.unit,
            pickupAddress: donationData.pickupAddress,
            preparedAt: donationData.preparedAt,
            expiryAt: donationData.expiryAt,

            // Add new images without deleting existing images
            ...(images.length > 0 && {
                images: {
                    create: images,
                },
            }),
        },

        include: {
            images: true,
        },
    });

    return updatedDonation;
};


const removeDonationImage = async (donorId, donationId, imageId) => {
    // Check donation ownership
    const donation = await prisma.donation.findFirst({
        where: {
            id: donationId,
            donorId,
        },
    });

    if (!donation) {
        throw new Error("Donation not found");
    }

    // Check whether image belongs to this donation
    const image = await prisma.donationImage.findFirst({
        where: {
            id: imageId,
            donationId,
        },
    });

    if (!image) {
        throw new Error("Donation image not found");
    }

    // Delete image from Supabase Storage
    await deleteDonationImage(image.imageUrl);

    // Delete image record from PostgreSQL
    await prisma.donationImage.delete({
        where: {
            id: imageId,
        },
    });

    return {
        message: "Donation image deleted successfully",
        imageId,
    };
};


const markExpiredDonations = async () => {
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
        // Find donations that have expired and are not completed,
        // cancelled, rejected, or already expired.
        const expiredDonations = await tx.donation.findMany({
            where: {
                expiryAt: {
                    lte: now,
                },
                status: {
                    in: ["AVAILABLE", "REQUESTED"],
                },
            },
            select: {
                id: true,
            },
        });

        if (expiredDonations.length === 0) {
            return {
                count: 0,
                message: "No expired donations found",
            };
        }

        const donationIds = expiredDonations.map(
            (donation) => donation.id
        );

        // Update expired donations.
        const updatedDonations = await tx.donation.updateMany({
            where: {
                id: {
                    in: donationIds,
                },
            },
            data: {
                status: "EXPIRED",
            },
        });

        // Reject pending requests for these donations.
        await tx.donationRequest.updateMany({
            where: {
                donationId: {
                    in: donationIds,
                },
                status: "PENDING",
            },
            data: {
                status: "REJECTED",
            },
        });

        return {
            count: updatedDonations.count,
            message: "Expired donations updated successfully",
        };
    });

    return result;
};



export {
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
    markExpiredDonations,
};