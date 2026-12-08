import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true,
        unique: true
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other']
    },
    location: {
        type: String
    },
    phone: {
        type: Number
    },
    address: {
        type: String
    },




})
const profile = mongoose.model('profiles', userSchema)
export default profile