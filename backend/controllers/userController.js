const User = require("../models/User");
const Skill = require("../models/Skill");
const Request = require("../models/Request");

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      users,
    });
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({
      message: "Unable to fetch users",
    });
  }
};

// GET SINGLE USER PROFILE
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Unable to fetch user" });
  }
};

// UPDATE USER PROFILE (NAME & BIO)
const updateUserProfile = async (req, res) => {
  try {
    const { name, bio } = req.body;
    const updateData = {};
    if (name) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Unable to update profile" });
  }
};

// UPDATE USER ROLE (ADMIN FEATURE)
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["admin", "client", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User role updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update role error:", error);
    res.status(500).json({ message: "Unable to update role" });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Cascade delete user's skills and requests
    await Promise.all([
      Skill.deleteMany({ user: req.params.id }),
      Request.deleteMany({
        $or: [{ learner: req.params.id }, { provider: req.params.id }],
      }),
    ]);

    res.status(200).json({
      message: "User and associated data deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      message: "Unable to delete user",
    });
  }
};

// UPDATE PROFILE IMAGE
const updateProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a profile image",
      });
    }

    const profileImagePath = `/uploads/profileImages/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        profileImage: profileImagePath,
      },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Profile image updated successfully",
      user,
    });
  } catch (error) {
    console.error("Profile Image Error:", error);
    res.status(500).json({
      message: "Unable to update profile image",
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserProfile,
  updateUserRole,
  deleteUser,
  updateProfileImage,
};
