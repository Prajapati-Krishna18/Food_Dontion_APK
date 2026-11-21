const { prisma } = require("../config/database");

// Get user profile by ID
const getUserProfile = async (userId) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },

        // Never return the password hash
        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};


const updateUserProfile = async (userId, data) => {
    const updatedUser = await prisma.user.update({
        where: {
            id: userId,
        },

        data: {
            fullName: data.fullName,
            phone: data.phone,
        },

        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    return updatedUser;
};


module.exports = {
    getUserProfile,
    updateUserProfile
};
