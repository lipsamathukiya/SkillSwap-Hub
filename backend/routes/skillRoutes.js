
const express = require("express");
const router = express.Router();

const Skill = require("../models/Skill");
const Request = require("../models/Request");
const User = require("../models/User");
const upload = require("../middleware/upload");

// ===============================
// ADD SKILL
// ===============================
router.post("/", upload.single("file"), async (req, res) => {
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

    if (!title) {
      return res.status(400).json({
        message: "Skill title is required",
      });
    }

    let filePath = "";
    let originalFileName = "";
    let fileSize = 0;
    let fileType = "";

    if (req.file) {
      filePath = `/uploads/skillFiles/${req.file.filename}`;
      originalFileName = req.file.originalname;
      fileSize = req.file.size;
      fileType = req.file.mimetype;
    }

    let resolvedUserName = userName;

    if (!resolvedUserName && user) {
      const u = await User.findById(user);

      if (u) {
        resolvedUserName = u.name;
      }
    }

    const skill = await Skill.create({
      title,
      category: category || "Other",
      level: level || "Beginner",
      description: description || "",
      video: video || "",
      blog: blog || "",

      // Save Image URL in MongoDB
      image: image || "",

      file: filePath,
      fileName: originalFileName,
      fileSize,
      fileType,
      user: user || null,
      userName: resolvedUserName || "Skill Provider",
    });

    res.status(201).json({
      message: "Skill added successfully",
      skill,
    });

  } catch (error) {
    console.error("Add Skill Error:", error);

    res.status(500).json({
      message: "Unable to add skill",
      error: error.message,
    });
  }
});


// ===============================
// GET ALL SKILLS
// ===============================
router.get("/", async (req, res) => {
  try {
    const skills = await Skill.find()
      .populate("user", "name email profileImage role")
      .sort({ createdAt: -1 });

    res.status(200).json({ skills });

  } catch (error) {
    console.error("Fetch Skills Error:", error);

    res.status(500).json({
      message: "Unable to fetch skills",
    });
  }
});


// ===============================
// GET SKILLS BY USER
// ===============================
router.get("/user/:userId", async (req, res) => {
  try {
    const skills = await Skill.find({
      user: req.params.userId,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({ skills });

  } catch (error) {
    console.error("Fetch user skills error:", error);

    res.status(500).json({
      message: "Unable to fetch user skills",
    });
  }
});


// ===============================
// GET SINGLE SKILL
// ===============================
router.get("/:id", async (req, res) => {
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

    res.status(200).json({ skill });

  } catch (error) {
    console.error("Get skill by id error:", error);

    res.status(500).json({
      message: "Unable to fetch skill details",
    });
  }
});


// ===============================
// UPDATE SKILL
// ===============================
router.put("/:id", upload.single("file"), async (req, res) => {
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

    const updateData = {};

    if (title !== undefined) {
      updateData.title = title;
    }

    if (category !== undefined) {
      updateData.category = category;
    }

    if (level !== undefined) {
      updateData.level = level;
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (video !== undefined) {
      updateData.video = video;
    }

    if (blog !== undefined) {
      updateData.blog = blog;
    }

    // IMPORTANT: Update Image URL
    if (image !== undefined) {
      updateData.image = image;
    }

    // Update Learning Material File
    if (req.file) {
      updateData.file = `/uploads/skillFiles/${req.file.filename}`;
      updateData.fileName = req.file.originalname;
      updateData.fileSize = req.file.size;
      updateData.fileType = req.file.mimetype;
    }

    const skill = await Skill.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    res.status(200).json({
      message: "Skill updated successfully",
      skill,
    });

  } catch (error) {
    console.error("Update Skill Error:", error);

    res.status(500).json({
      message: "Unable to update skill",
      error: error.message,
    });
  }
});


// ===============================
// GET UNLOCKED LEARNING CONTENT
// ===============================
router.get(
  "/learning-content/:skillId/:userId",
  async (req, res) => {
    try {
      const { skillId, userId } = req.params;

      const skill = await Skill.findById(skillId);

      if (!skill) {
        return res.status(404).json({
          message: "Skill not found",
        });
      }

      const isOwner =
        skill.user &&
        String(skill.user) === String(userId);

      const userObj = await User.findById(userId);

      const isAdmin =
        userObj && userObj.role === "admin";

      const acceptedRequest = await Request.findOne({
        learner: userId,
        skill: skillId,
        status: "Accepted",
      });

      if (!isOwner && !isAdmin && !acceptedRequest) {
        return res.status(403).json({
          message:
            "Learning content is locked. Send a request to unlock learning materials.",
        });
      }

      res.status(200).json({
        learningContent: {
          _id: skill._id,
          title: skill.title,
          video: skill.video,
          blog: skill.blog,

          // Return Image URL
          image: skill.image,

          file: skill.file,
          fileName: skill.fileName,
          fileSize: skill.fileSize,
          fileType: skill.fileType,
        },
      });

    } catch (error) {
      console.error("Learning Content Error:", error);

      res.status(500).json({
        message: "Unable to fetch learning content",
      });
    }
  }
);


// ===============================
// DELETE SKILL
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);

    if (!skill) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    await Request.deleteMany({
      skill: req.params.id,
    });

    res.status(200).json({
      message: "Skill deleted successfully",
    });

  } catch (error) {
    console.error("Delete Skill Error:", error);

    res.status(500).json({
      message: "Unable to delete skill",
    });
  }
});

module.exports = router;
