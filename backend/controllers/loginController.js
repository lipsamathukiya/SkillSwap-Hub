const User = require("../models/User");
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Check in User collection first
    let user = await User.findOne({ email: cleanEmail });
    let role = "client";

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          message: "Invalid email or password",
        });
      }

      role = user.role || (cleanEmail === "admin@gmail.com" ? "admin" : "client");

      return res.status(200).json({
        message: "Login successful",
        user: {
          _id: user._id,
          id: user._id,
          name: user.name,
          email: user.email,
          role,
          profileImage: user.profileImage || "",
          bio: user.bio || "",
        },
      });
    }

    // 2. Fallback check in Admin collection
    const admin = await Admin.findOne({ email: cleanEmail });
    if (admin) {
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res.status(400).json({
          message: "Invalid email or password",
        });
      }

      return res.status(200).json({
        message: "Admin Login Successful",
        user: {
          _id: admin._id,
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: "admin",
          profileImage: "",
          bio: "SkillSwap Hub Administrator",
        },
      });
    }

    return res.status(400).json({
      message: "Invalid email or password",
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

module.exports = { loginUser };
