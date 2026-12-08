import { OAuth2Client } from "google-auth-library";
import userRegistrationModel from "../models/registrationModel.js";

const googleAuthClient = new OAuth2Client();

export const googleLogin = async (req, res) => {
    const { idToken } = req.body || {};

    if (typeof idToken !== "string" || !idToken.trim()) {
        return res.status(400).json({
            success: false,
            message: "Google ID token is required"
        });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
        console.error("Google login is unavailable: GOOGLE_CLIENT_ID is not configured");
        return res.status(500).json({
            success: false,
            message: "Unable to log in with Google"
        });
    }

    let payload;
    try {
        const ticket = await googleAuthClient.verifyIdToken({
            idToken: idToken.trim(),
            audience: clientId
        });
        payload = ticket.getPayload();
    } catch {
        console.warn("Google ID token verification failed");
        return res.status(401).json({
            success: false,
            message: "Invalid Google ID token"
        });
    }

    if (
        !payload ||
        typeof payload.email !== "string" ||
        !payload.email.trim() ||
        payload.email_verified !== true
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid Google ID token"
        });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    let user;
    try {
        user = await userRegistrationModel.findOne({ email: normalizedEmail });
    } catch {
        console.error("Google login account lookup failed");
        return res.status(500).json({
            success: false,
            message: "Unable to log in"
        });
    }

    if (!user) {
        return res.status(403).json({
            success: false,
            message: "No PawGo account found. Please register first."
        });
    }

    if (!req.session) {
        console.error("Google login session is unavailable");
        return res.status(500).json({
            success: false,
            message: "Unable to log in"
        });
    }

    req.session.user = {
        id: user._id,
        email: user.email
    };

    const isAdmin = req.session.user.email === process.env.ADMIN_EMAIL;
    return res.status(200).json({
        success: true,
        message: "User logged in successfully",
        isAdmin
    });
};
