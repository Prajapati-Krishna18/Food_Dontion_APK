const {
    registerUser,
    loginUser,
} = require("../services/auth.service");

// ========================================
// REGISTER CONTROLLER
// ========================================

const registerController = async (req, res) => {
    try {
        const { fullName, email, phone, password, role } = req.body;

        // Check required fields
        if (!fullName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required",
            });
        }

        // Validate full name
        if (
            typeof fullName !== "string" ||
            fullName.trim().length < 2
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name must contain at least 2 characters",
            });
        }

        // Validate email
        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address",
            });
        }

        // Validate password
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters",
            });
        }

        // Validate role
        if (
            role !== undefined &&
            !["DONOR", "RECIPIENT"].includes(role)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role",
            });
        }

        // Prevent public ADMIN registration
        const userRole = role || "DONOR";

        // Call registration service
        const user = await registerUser({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),

            phone:
                typeof phone === "string"
                    ? phone.trim() || undefined
                    : undefined,

            password,
            role: userRole,
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            data: user,
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.message === "Email is already registered") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong during registration",
        });
    }
};

// ========================================
// LOGIN CONTROLLER
// ========================================

const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        // Validate email
        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address",
            });
        }

        // Validate password
        if (typeof password !== "string" || password.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Password is required",
            });
        }

        // Call login service
        const result = await loginUser(
            email.trim().toLowerCase(),
            password
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result,
        });

    } catch (error) {
        console.error("Login error:", error);

        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong during login",
        });
    }
};

module.exports = {
    registerController,
    loginController,
};
