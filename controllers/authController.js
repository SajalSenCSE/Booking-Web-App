const OTP = require('../models/OTP');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { sendVerificationEmail } = require('../utils/email-services');
const { jwt } = require('jsonwebtoken');


const gerateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    });
}

const login = async (req, res) => {
    const { email, password } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: 'Invalid email or password' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password' });
    }
    if (!user.isVerified) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await OTP.deleteMany({ user_id: user._id, action: 'account_verification' });
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        const otpEntry = new OTP({
            user_id: user._id,
            email,
            otp,
            action: 'account_verification',
            expiresAt
        });
        await otpEntry.save();
        await sendVerificationEmail(email, otp, 'Account');
        return res.status(400).json({ message: 'Account not verified. OTP sent to email.' });
    }
    res.json({
        message: 'Login successful', data: {
            _id: user._id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role,
            token: gerateToken(user._id, user.role)
        }
    });
};

const register = async (req, res) => {
    const {
        first_name,
        last_name,
        address1,
        country,
        city,
        town,
        phone,
        phone_code,
        email,
        role,
        password
    } = req.body;

    try {
        console.log(req.body);
        const existingUser = await User.findOne({
            $or: [
                { email },
                { phone, phone_code }
            ]
        });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (existingUser) {
            return res.status(400).json({ message: 'Email or phone number already exists' });
        }

        const user = new User({
            first_name,
            last_name,
            address1,
            country,
            city,
            town,
            phone,
            phone_code,
            email,
            role,
            password: hashedPassword
        });

        await user.save();
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        const otpEntry = new OTP({
            user_id: user._id,
            email,
            otp,
            action: 'account_verification',
            expiresAt
        });
        await otpEntry.save();
        await sendVerificationEmail(email, otp, 'Account');

        res.status(201).json({
            message: 'Registration successful',
            user: {
                _id: user._id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        });
    }
};
const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    const otpEntry = await OTP.findOne({ email, otp, action: 'account_verification' });
    if (!otpEntry) {
        return res.status(400).json({ message: 'Invalid OTP' });
    }
    await User.findByIdAndUpdate(otpEntry.user_id, { isVerified: true });
    await OTP.deleteMany({ user_id: otpEntry.user_id, action: 'account_verification' });
    res.json({
        message: 'Account verified successfully', data: {
            _id: otpEntry.user_id,
            email: otpEntry.email,
            name: `${otpEntry.first_name} ${otpEntry.last_name}`,
            role: otpEntry.role,
            token: gerateToken(otpEntry.user_id, otpEntry.role)
        }
    });
}

module.exports = { login, register, verifyOTP };