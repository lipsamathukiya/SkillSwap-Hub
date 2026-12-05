
const express = require("express");
const multer = require("multer");

const router = express.Router();

const Skill = require("../models/Skill");
const Request = require("../models/Request");
const User = require("../models/User");
const upload = require("../middleware/upload");

// =========================
// ADD NEW SKILL
// =========================
router.post("/", (req, res, next) => {
  const saveSkill = async () => {
    try {
      const {
        title,
        category,
        level,
        description,
        video,
        blog,
        image,
        user,
        userName,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Skill title is required",
        });
      }

      let finalUserName = userName || "";

      if (user) {
        const existingUser = await User.findById(user);

        if (existingUser) {
          finalUserName = existingUser.name || finalUserName;
        }
      }

      const newSkill = new Skill({
        title: title.trim(),
        category: category || "Other",
        level: level || "Beginner",
        description: description || "",
        video: video || "",
        blog: blog || "",
        image: image || "",
        user: user || null,
        userName: finalUserName,

        file: req.file
          ? `/uploads/skillFiles/${req.file.filename}`
          : "",

        fileName: req.file ? req.file.originalname : "",
        fileSize: req.file ? req.file.size : 0,
        fileType: req.file ? req.file.mimetype : "",
      });

      await newSkill.save();

      res.status(201).json({
        success: true,
        message: "Skill added successfully",
        skill: newSkill,
      });

    } catch (error) {
      next(error);
    }
  };

  if (req.is("multipart/form-data")) {
    upload.single("file")(req, res, (error) => {
      if (error) {
        return next(error);
      }

      saveSkill();
    });
  } else {
    saveSkill();
  }
});

// =========================
// GET ALL SKILLS
// =========================
router.get("/", async (req, res, next) => {
  try {
    const skills = await Skill.find()
      .populate("user", "name email profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json(skills);

  } catch (error) {
    next(error);
  }
});

// =========================
// GET USER SKILLS
// =========================
router.get("/user/:userId", async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid User ID",
      });
    }

    const skills = await Skill.find({
      user: userId,
    })
      .populate("user", "name email profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      skills,
    });

  } catch (error) {
    next(error);
  }
});

// =========================
// GET LEARNING CONTENT
// =========================
router.get(
  "/learning-content/:skillId/:userId",
  async (req, res, next) => {
    try {
      const { skillId, userId } = req.params;

      const skill = await Skill.findById(skillId).populate(
        "user",
        "name email profileImage"
      );

      if (!skill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const isOwner =
        skill.user &&
        skill.user._id.toString() === userId.toString();

      const isAdmin = user.role === "admin";

      const acceptedRequest = await Request.findOne({
        skill: skillId,
        learner: userId,
        status: "Accepted",
      });

      if (!isOwner && !isAdmin && !acceptedRequest) {
        return res.status(403).json({
          message: "You do not have permission to access this content",
        });
      }

      res.status(200).json({
        success: true,
        learningContent: {
          video: skill.video,
          blog: skill.blog,
          image: skill.image,
          file: skill.file,
          fileName: skill.fileName,
          fileType: skill.fileType,
        },
        provider: skill.user,
      });

    } catch (error) {
      next(error);
    }
  }
);

// =========================
// GET SINGLE SKILL
// =========================
router.get("/:id", async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).populate(
      "user",
      "name email profileImage"
    );

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.status(200).json(skill);

  } catch (error) {
    next(error);
  }
});

// =========================
// UPDATE SKILL
// =========================
router.put("/:id", (req, res, next) => {
  upload.single("file")(req, res, async (error) => {
    if (error) return next(error);

    try {
      const {
        title,
        category,
        level,
        description,
        video,
        blog,
        image,
      } = req.body;

      const updateData = {
        title,
        category,
        level,
        description,
        video,
        blog,
        image,
      };

      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      if (req.file) {
        updateData.file = `/uploads/skillFiles/${req.file.filename}`;
        updateData.fileName = req.file.originalname;
        updateData.fileSize = req.file.size;
        updateData.fileType = req.file.mimetype;
      }

      const updatedSkill = await Skill.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      ).populate("user", "name email profileImage");

      if (!updatedSkill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Skill updated successfully",
        skill: updatedSkill,
      });

    } catch (error) {
      next(error);
    }
  });
});

// =========================
// DELETE SKILL
// =========================
router.delete("/:id", async (req, res, next) => {
  try {
    const deletedSkill = await Skill.findByIdAndDelete(
      req.params.id
    );

    if (!deletedSkill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    await Request.deleteMany({
      skill: req.params.id,
    });

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });

  } catch (error) {
    next(error);
  }
});

// =========================
// MULTER + ROUTE ERROR HANDLER
// =========================
router.use((error, req, res, next) => {
  console.error("Skill Route Error:", error);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: error.message,
      code: error.code,
    });
  }

  return res.status(400).json({
    success: false,
    message: error.message || "Skill request failed",
  });
});

module.exports = router;
