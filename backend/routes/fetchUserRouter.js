import express from "express"
import { userData } from "../controllers/fetchUserDataController.js"
const router=express.Router()
router.get('/',userData);
export default router;