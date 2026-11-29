
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const { prisma } = require("../config/database");
const { sendPasswordResetEmail } = require("./email.service");

// ========================================
// REGISTER USER
// ========================================

const registerUser = async (data) => {
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new Error("Email is already registered");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    return await prisma.user.create({
        data: {
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            passwordHash: hashedPassword,
            role: data.role,
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            createdAt: true,
        },
    });
};

// ========================================
// LOGIN USER
// ========================================

const loginUser = async (email, password) => {
    const user = await prisma.user.findUnique({
        where: {
            email: email.toLowerCase().trim(),
        },
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured");
    }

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

// ========================================
// REQUEST PASSWORD RESET
// ========================================

const requestPasswordReset = async (email) => {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
    });

    // Use the same public response for unknown and registered emails.
    if (!user) {
        return;
    }

    // Generate a cryptographically secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash in the database.
    const tokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // Token expires after 15 minutes.
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Remove previous reset tokens for this user.
    await prisma.passwordResetToken.deleteMany({
        where: { userId: user.id },
    });

    // Store the new token hash.
    await prisma.passwordResetToken.create({
        data: {
            tokenHash,
            userId: user.id,
            expiresAt,
        },
    });

    const resetUrl = new URL(process.env.FRONTEND_RESET_URL);

    resetUrl.searchParams.set("token", resetToken);

    // Send reset link to registered email.
    try {
        await sendPasswordResetEmail(
            user.email,
            resetUrl.toString()
        );
    } catch (error) {
        // Clean up the token if email delivery fails.
        await prisma.passwordResetToken.deleteMany({
            where: { tokenHash },
        });

        throw error;
    }
};

// ========================================
// RESET PASSWORD
// ========================================

const resetPassword = async (token, newPassword) => {
    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const resetRecord = await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
    });

    if (!resetRecord) {
        throw new Error("Invalid or expired reset link");
    }

    if (resetRecord.expiresAt <= new Date()) {
        await prisma.passwordResetToken.delete({
            where: { id: resetRecord.id },
        });

        throw new Error("Invalid or expired reset link");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password and consume the token atomically.
    await prisma.$transaction([
        prisma.user.update({
            where: { id: resetRecord.userId },
            data: { passwordHash: hashedPassword },
        }),
        prisma.passwordResetToken.delete({
            where: { id: resetRecord.id },
        }),
    ]);

    return true;
};

module.exports = {
    registerUser,
    loginUser,
    requestPasswordReset,
    resetPassword,
};
