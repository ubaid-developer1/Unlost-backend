const router = require("express").Router();
const User = require("../Models/User");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const forgetpassword = require("../Models/forgetpassword");

// Generate Reset Code & Send Email
router.post("/request-reset", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "Email not found", status: false });
    }

    // Generate a 6-digit reset code
    const resetCode = crypto.randomInt(100000, 999999).toString();

    // Store reset code in DB
    await forgetpassword.create({
      userId: user._id,
      code: resetCode,
      isUsed: false,
    });

    // Send email with reset code (Configure your SMTP settings)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Code",
      text: `Your password reset code is: ${resetCode}`,
    });

    res.json({ message: "Reset code sent successfully", status: true });
  } catch (err) {
    res.status(500).json({ message: err.message, status: false });
  }
});

// Verify Reset Code
router.post("/verify-otp", async (req, res) => {
    try {
      const { email, code } = req.body;
  
      // Find the user by email
      const user = await User.findOne({ email });
  
      if (!user) {
        return res.status(404).json({ message: "User not found", status: false });
      }
  
      // Find the reset entry based on the userId, code, and if it has been used
      const resetEntry = await forgetpassword.findOne({
        userId: user._id,
        code,
        isUsed: false,
      });
  
      if (!resetEntry) {
        return res
          .status(400)
          .json({ message: "Invalid or expired code", status: false });
      }
  
      // Calculate expiry time (for example, 15 minutes)
      const expiryTime = 15 * 60 * 1000; // 15 minutes in milliseconds
      const createdOn = new Date(resetEntry.createdOn).getTime();
      const currentTime = Date.now();
  
      if (currentTime - createdOn > expiryTime) {
        return res.status(400).json({
          message: "Code has expired. Please request a new code.",
          status: false,
        });
      }
  
      // If the code is valid and not expired, return success response
      res.json({ message: "Code verified", status: true });
    } catch (err) {
      res.status(500).json({ message: err.message, status: false });
    }
  });

// Reset Password
router.post("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found", status: false });
    }

    const resetEntry = await forgetpassword.findOne({
      userId: user._id,
      isUsed: false,
    });

    if (!resetEntry) {
      return res
        .status(400)
        .json({ message: "Invalid or expired code", status: false });
    }

    // Update password
    const bcrypt = require("bcrypt");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    // Mark reset code as used
    resetEntry.isUsed = true;
    await resetEntry.save();

    res.json({ message: "Password reset successfully", status: true });
  } catch (err) {
    res.status(500).json({ message: err.message, status: false });
  }
});

module.exports = router;
