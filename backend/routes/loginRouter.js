import express from "express";
import { login, logout } from "../controllers/loginController.js";
import { googleLogin } from "../controllers/googleLoginController.js";

const router = express.Router();

router.post('/', login);
router.post('/logout', logout);
router.post('/google', googleLogin);
export default router;
