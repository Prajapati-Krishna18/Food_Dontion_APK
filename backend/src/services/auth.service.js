
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { prisma } = require("../config/database");

// ========================================
// REGISTER USER
// ========================================

const registerUser = async (data) => {
    // Check whether email already exists
    const existingUser = await prisma.user.findUnique({
        where: {
            email: data.email,
        },
    });

    if (existingUser) {
        throw new Error("Email is already registered");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user in database
    const newUser = await prisma.user.create({
        data: {
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            passwordHash: hashedPassword,
            role: data.role,
        },

        // Return only safe user details
        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
        },
    });

    return newUser;
};

// ========================================
// LOGIN USER
// ========================================

const loginUser = async (email, password) => {
    // Find user by email
    const user = await prisma.user.findUnique({
        where: {
            email: email.toLowerCase().trim(),
        },
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    // Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    // Get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT token
    const token = jwt.sign(
        {
            userId: user.id,
            role: user.role,
        },
        jwtSecret,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
        }
    );

    // Return token and safe user details
    return {
        token,

        user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            role: user.role,
        },
    };
};

module.exports = {
    registerUser,
    loginUser,
};
