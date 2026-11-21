const {
    getUserProfile,
    updateUserProfile,
} = require("../services/user.service");

// Get logged-in user's profile
const getProfileController = async (req, res) => {
    try {
        // Get user ID from authenticated request
        const userId = req.user.userId;

        // Call user service
        const user = await getUserProfile(userId);

        // Send successful response
        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            data: user,
        });

    } catch (error) {
        console.error("Get profile error:", error);

        if (error.message === "User not found") {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching profile",
        });
    }
};


const updateProfileController = async (req, res) => {
    try {
        const userId = req.user.userId;

        const { fullName, phone } = req.body;

        // Check whether at least one field is provided
        if (fullName === undefined && phone === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide fullName or phone to update",
            });
        }

        // Validate fullName
        if (
            fullName !== undefined &&
            (typeof fullName !== "string" || !fullName.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name must be a valid non-empty string",
            });
        }

        // Validate phone
        if (
            phone !== undefined &&
            (typeof phone !== "string" || !phone.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Phone must be a valid non-empty string",
            });
        }

        const updatedUser = await updateUserProfile(userId, {
            fullName: fullName?.trim(),
            phone: phone?.trim(),
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedUser,
        });

    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === "P2025") {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong while updating profile",
        });
    }
};


module.exports = {
    getProfileController,
    updateProfileController,
};
