const { verify } = require('crypto');
const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    address1: { type: String, required: true },
    country: { type: String, required: true },
    city: { type: String, required: false },
    town: { type: String, required: false },
    phone: { type: String, required: false },
    phone_code: { type: String, required: false },
    email: { type: String, required: false, unique: true },
    role: {
            type: String,
            required: true,
            enum: ['admin', 'user', 'superadmin']
        },
    password: { type: String, required: true },
    is_verified: { type: Boolean, default: false },
    verify_by: { type: String, enum: ['email', 'phone'] },
    image_url: { type: String },
});

const User = mongoose.model('User', userSchema);
module.exports = User;