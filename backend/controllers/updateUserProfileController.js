import mongoose from "mongoose";
import profile from "../models/userProfilesModel.js";

export const updateUserProfile = async (req, res) => {
    try {
        const { gender, location, phone, address } = req.body || {};
        const updates = {};

        if (gender !== undefined) {
            if (!["male", "female", "other"].includes(gender)) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid gender"
                });
            }
            updates.gender = gender;
        }

        if (location !== undefined) {
            if (typeof location !== "string" || !location.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid location"
                });
            }
            updates.location = location.trim();
        }

        if (phone !== undefined) {
            const phoneNumber = Number(phone);
            if (
                (typeof phone !== "string" && typeof phone !== "number") ||
                !Number.isFinite(phoneNumber) ||
                phoneNumber <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid phone number"
                });
            }
            updates.phone = phoneNumber;
        }

        if (address !== undefined) {
            if (typeof address !== "string" || !address.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid address"
                });
            }
            updates.address = address.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one valid profile field to update"
            });
        }

        const updatedProfile = await profile
            .findOneAndUpdate(
                { userId: req.session.user.id },
                {
                    $set: updates,
                    $setOnInsert: { userId: req.session.user.id }
                },
                { new: true, runValidators: true, upsert: true }
            )
            .select("gender location phone address");

        return res.status(200).json({
            success: true,
            data: updatedProfile
        });
    } catch (error) {
        if (
            error instanceof mongoose.Error.ValidationError ||
            error instanceof mongoose.Error.CastError
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid profile details"
            });
        }

        console.error("Error updating user profile:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};
