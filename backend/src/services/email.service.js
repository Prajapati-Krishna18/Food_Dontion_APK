
const { Resend } = require("resend");

if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is missing in .env");
}

const resend = new Resend(process.env.RESEND_API_KEY);

const sendPasswordResetEmail = async (email, resetLink) => {
    try {
        const { data, error } = await resend.emails.send({
            from: process.env.EMAIL_FROM,
            to: [email],
            subject: "Reset Your FoodShare Password",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f8fff7; border-radius: 12px;">
                    <h1 style="color: #168447; text-align: center;">
                        FoodShare
                    </h1>

                    <h2 style="color: #222;">Password Reset Request</h2>

                    <p>Hello,</p>

                    <p>
                        We received a request to reset your FoodShare account password.
                        Click the button below to create a new password.
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a
                            href="${resetLink}"
                            style="background: #168447; color: white; padding: 14px 25px; text-decoration: none; border-radius: 8px; display: inline-block;"
                        >
                            Reset Password
                        </a>
                    </div>

                    <p>
                        This link expires in 15 minutes and can only be used once.
                    </p>

                    <p>
                        If you did not request this, you can safely ignore this email.
                    </p>

                    <hr style="border: none; border-top: 1px solid #ddd;">

                    <p style="color: #777; font-size: 12px; text-align: center;">
                        FoodShare – Share Food. Spread Happiness.
                    </p>
                </div>
            `,
        });

        if (error) {
            console.error("Resend email error:", error);
            throw new Error("Failed to send password reset email");
        }

        return data;
    } catch (error) {
        console.error("Email service error:", error.message);
        throw error;
    }
};

module.exports = {
    sendPasswordResetEmail,
};
