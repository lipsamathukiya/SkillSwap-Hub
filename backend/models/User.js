const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "client", "user"],
      default: "client",
    },
    profileImage: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "I love learning and sharing new skills.",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
