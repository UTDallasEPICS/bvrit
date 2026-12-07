import express from "express";
import { updateUserProfile } from "../controllers/updateUserProfileController.js";

const router = express.Router();

router.patch("/", updateUserProfile);

export default router;
