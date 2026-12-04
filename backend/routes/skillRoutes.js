
const express = require("express");
const router = express.Router();

const path = require("path");
const fs = require("fs");
const multer = require("multer");

const Skill = require("../models/Skill");
const Request = require("../models/Request");
const User = require("../models/User");
const upload = require("../middleware/upload");

// =====================================
// UPLOAD FOLDERS
// =====================================

const skillImagesPath = path.join(
  __dirname,
  "../uploads/skillImages"
);

const skillVideosPath = path.join(
  __dirname,
  "../uploads/skillVideos"
);

fs.mkdirSync(skillImagesPath, { recursive: true });
fs.mkdirSync(skillVideosPath, { recursive: true });

// =====================================
// COMMON FILENAME
// =====================================

function generateFileName(file) {
  return (
    Date.now() +
    "-" +
    Math.round(Math.random() * 1e9) +
    path.extname(file.originalname).toLowerCase()
  );
}

// =====================================
// IMAGE UPLOAD CONFIGURATION
// =====================================

const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, skillImagesPath);
  },

  filename: (req, file, cb) => {
    cb(null, generateFileName(file));
  },
});

const imageUpload = multer({
  storage: imageStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedImages = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedImages.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
  },
});

// =====================================
// VIDEO UPLOAD CONFIGURATION
// =====================================

const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, skillVideosPath);
  },

  filename: (req, file, cb) => {
    cb(null, generateFileName(file));
  },
});

const videoUpload = multer({
  storage: videoStorage,
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedVideos = [
      "video/mp4",
      "video/webm",
      "video/ogg",
    ];

    if (allowedVideos.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only MP4, WEBM and OGG videos are allowed"));
    }
  },
});

// =====================================
// HANDLE ALL THREE UPLOADS
// =====================================

const skillUpload = (req, res, next) => {
  // First: Learning Material
  upload.single("file")(req, res, (fileError) => {
    if (fileError) return next(fileError);

    req.skillMaterialFile = req.file || null;

    // Second: Image
    imageUpload.single("imageFile")(req, res, (imageError) => {
      if (imageError) return next(imageError);

      req.skillImageFile = req.file || null;

      // Third: Video
      videoUpload.single("videoFile")(req, res, (videoError) => {
        if (videoError) return next(videoError);

        req.skillVideoFile = req.file || null;

        next();
      });
    });
  });
};

// =====================================
// ADD SKILL
// =====================================

router.post("/", skillUpload, async (req, res) => {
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
        message: "Skill title is required",
      });
    }

    // Learning Material
    const uploadedFile = req.skillMaterialFile;

    let filePath = "";
    let originalFileName = "";
    let fileSize = 0;
    let fileType = "";

    if (uploadedFile) {
      filePath = `/uploads/skillFiles/${uploadedFile.filename}`;
      originalFileName = uploadedFile.originalname;
      fileSize = uploadedFile.size;
      fileType = uploadedFile.mimetype;
    }

    // Image URL or Local Image
    let imagePath = image || "";

    if (req.skillImageFile) {
      imagePath =
        `/uploads/skillImages/${req.skillImageFile.filename}`;
    }

    // Video URL or Local Video
    let videoPath = video || "";

    if (req.skillVideoFile) {
      videoPath =
        `/uploads/skillVideos/${req.skillVideoFile.filename}`;
    }

    // Get Provider Name
    let resolvedUserName = userName;

    if (!resolvedUserName && user) {
      const u = await User.findById(user);

      if (u) {
        resolvedUserName = u.name;
      }
    }

    const skill = await Skill.create({
      title: title.trim(),
      category: category || "Other",
      level: level || "Beginner",
      description: description || "",
      video: videoPath,
      blog: blog || "",
      image: imagePath,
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

// =====================================
// GET ALL SKILLS
// =====================================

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

// =====================================
// GET SKILLS BY USER
// =====================================

router.get("/user/:userId", async (req, res) => {
  try {
    const skills = await Skill.find({
      user: req.params.userId,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({ skills });
  } catch (error) {
    console.error("Fetch User Skills Error:", error);

    res.status(500).json({
      message: "Unable to fetch user skills",
    });
  }
});

// =====================================
// GET UNLOCKED LEARNING CONTENT
// Keep before /:id
// =====================================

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

// =====================================
// GET SINGLE SKILL
// =====================================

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
    console.error("Get Skill Error:", error);

    res.status(500).json({
      message: "Unable to fetch skill details",
    });
  }
});

// =====================================
// UPDATE SKILL
// =====================================

router.put("/:id", skillUpload, async (req, res) => {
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

    if (image !== undefined) {
      updateData.image = image;
    }

    // Replace Image
    if (req.skillImageFile) {
      updateData.image =
        `/uploads/skillImages/${req.skillImageFile.filename}`;
    }

    // Replace Video
    if (req.skillVideoFile) {
      updateData.video =
        `/uploads/skillVideos/${req.skillVideoFile.filename}`;
    }

    // Replace Learning Material
    if (req.skillMaterialFile) {
      const uploadedFile = req.skillMaterialFile;

      updateData.file =
        `/uploads/skillFiles/${uploadedFile.filename}`;

      updateData.fileName = uploadedFile.originalname;
      updateData.fileSize = uploadedFile.size;
      updateData.fileType = uploadedFile.mimetype;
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

// =====================================
// DELETE SKILL
// =====================================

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

// =====================================
// UPLOAD ERROR HANDLER
// =====================================

router.use((error, req, res, next) => {
  console.error("Skill Upload Error:", error);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.message,
    });
  }

  return res.status(400).json({
    message: error.message || "Skill upload failed",
  });
});

module.exports = router;
