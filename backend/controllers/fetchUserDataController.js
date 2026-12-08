import profile from "../models/userProfilesModel.js";
import adoptionApplicationModel from "../models/adoptionApplicationModel.js";

export const userData = async (req, res) => {
    try {
        const userId = req.session.user.id;

        const userProfile = await profile
            .findOneAndUpdate(
                { userId },
                { $setOnInsert: { userId } },
                { new: true, upsert: true, setDefaultsOnInsert: true }
            )
            .select("userId gender location phone address")
            .populate("userId", "fname email");

        const applicationHistory = await adoptionApplicationModel
            .find({ userId })
            .select("petId status createdAt")
            .populate("petId", "name age gender imagePath adoptionStatus");

        const adoptedPets = applicationHistory
            .filter((application) => application.status === "Approved")
            .map((application) => application.petId)
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            data: {
                profile: userProfile,
                adoptedPets,
                applicationHistory
            }
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user data"
        });
    }
};