const mongoose = require("mongoose");

const ForgetPasswordSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    code: { type: String, required: true },
    isUsed: { type: Boolean, required: true, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("forgetpassword", ForgetPasswordSchema);
