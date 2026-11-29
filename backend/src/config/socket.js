const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const initializeSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "*",
            methods: ["GET", "POST"],
        },
    });

    // ========================================
    // SOCKET AUTHENTICATION
    // ========================================

    io.use((socket, next) => {
        try {
            const token =
                socket.handshake.auth?.token ||
                socket.handshake.headers.authorization?.split(" ")[1];

            if (!token) {
                return next(new Error("Authentication token is required."));
            }

            const jwtSecret = process.env.JWT_SECRET;

            if (!jwtSecret) {
                return next(new Error("Authentication configuration error."));
            }

            const decoded = jwt.verify(token, jwtSecret);

            if (
                typeof decoded === "string" ||
                typeof decoded.userId !== "string" ||
                typeof decoded.role !== "string"
            ) {
                return next(new Error("Invalid authentication token."));
            }

            socket.user = {
                userId: decoded.userId,
                role: decoded.role,
            };

            next();

        } catch (error) {
            console.error("Socket authentication error:", error.message);

            next(new Error("Invalid or expired authentication token."));
        }
    });

    // ========================================
    // SOCKET CONNECTION
    // ========================================

    io.on("connection", (socket) => {
        const { userId, role } = socket.user;

        // Each authenticated user joins their own private room.
        socket.join(`user:${userId}`);

        console.log(
            `Socket connected: ${role} | User ID: ${userId}`
        );

        socket.on("disconnect", (reason) => {
            console.log(
                `Socket disconnected: ${userId} | Reason: ${reason}`
            );
        });
    });

    return io;
};

module.exports = initializeSocket;