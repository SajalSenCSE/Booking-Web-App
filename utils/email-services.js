const nodeMailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();
const transporter = nodeMailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendVerificationEmail = async (email, otp, type) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `${type} Verification`,
    html: `
      <div style="margin:0; padding:0; background:#f4f4f4; font-family:Arial, sans-serif;">
        <div style="max-width:500px; margin:40px auto; background:#ffffff; border:1px solid #e5e5e5; border-radius:8px; padding:30px; text-align:center;">
          <h2 style="margin:0 0 20px; color:#333333;">${type} Verification</h2>
          <p style="font-size:16px; color:#555555; margin:0 0 20px;">
            Your OTP is:
          </p>
          <div style="display:inline-block; padding:15px 30px; border:1px solid #dcdcdc; border-radius:8px; background:#f9f9f9; font-size:28px; font-weight:bold; letter-spacing:6px; color:#222222;">
            ${otp}
          </div>
          <p style="font-size:14px; color:#777777; margin:20px 0 0;">
            Please use this code to complete your verification.
          </p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error(`Error sending verification email to ${email}:`, error);
  }
};

module.exports = { transporter, sendVerificationEmail };