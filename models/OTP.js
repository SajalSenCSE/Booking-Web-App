const mongoose = require('mongoose');
const otpSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    email: { type: String, required: false },
    phone: { type: String, required: false },
    otp: { type: String, required: true },
    action:{ type: String, enum: ['account_verification', 'event_booking', 'password_reset'], required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now , expires: '5m' }
});

const OTP = mongoose.model('OTP', otpSchema);
module.exports = OTP;