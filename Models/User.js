const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: false },
    isGoogle: { type: Boolean, required: false },
    profile: {
      type: String,
      required: false,
      default:
        "https://t3.ftcdn.net/jpg/05/87/76/66/360_F_587766653_PkBNyGx7mQh9l1XXPtCAq1lBgOsLl6xH.jpg",
    },
    Location: {
      type: [
        {
          locationName: { type: String, required: true },
          isCustom:{type:Boolean, required: true},
        },
      ],
      default: [
        { locationName: "Living Room" , isCustom:false },
        { locationName: "Office" , isCustom:false },
        { locationName: "Bedroom" , isCustom:false },
        { locationName: "Garage" , isCustom:false },
        { locationName: "Basement" , isCustom:false },
      ],
    },
    itemsLimit:{type:Number , default:50 , required: true},
    customLocationLimit:{type:Number , default:0 , required: true},
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
