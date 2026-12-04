
const express = require("express");
const router = express.Router();

const path = require("path");
const fs = require("fs");
const multer = require("multer");

const Course = require("../models/Course");

// CREATE UPLOAD FOLDERS
const courseFilesPath = path.join(
  __dirname,
  "../uploads/courseFiles"
);

const courseImagesPath = path.join(
  __dirname,
  "../uploads/courseImages"
);

fs.mkdirSync(courseFilesPath, { recursive: true });
fs.mkdirSync(courseImagesPath, { recursive: true });

// MULTER STORAGE
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "courseImage") {
      cb(null, courseImagesPath);
    } else if (file.fieldname === "file") {
      cb(null, courseFilesPath);
    } else {
      cb(new Error("Invalid upload field"), false);
    }
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

// FILE FILTER
const fileFilter = (req, file, cb) => {
  if (file.fieldname === "courseImage") {
    const allowedImages = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedImages.includes(file.mimetype)) {
      return cb(
        new Error("Only JPG, PNG and WEBP images are allowed")
      );
    }
  }

  cb(null, true);
};

// MULTER CONFIGURATION
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

// HANDLE BOTH FILES IN ONE REQUEST
const courseUpload = upload.fields([
  { name: "file", maxCount: 1 },
  { name: "courseImage", maxCount: 1 },
]);

// ADD COURSE
router.post("/", courseUpload, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      level,
      video,
      blog,
      image,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Course title is required",
      });
    }

    const uploadedFile = req.files?.file?.[0];
    const uploadedImage = req.files?.courseImage?.[0];

    let filePath = "";
    let fileName = "";

    if (uploadedFile) {
      filePath =
        `/uploads/courseFiles/${uploadedFile.filename}`;

      fileName = uploadedFile.originalname;
    }

    // Uploaded image gets priority over online URL
    let imagePath = image || "";

    if (uploadedImage) {
      imagePath =
        `/uploads/courseImages/${uploadedImage.filename}`;
    }

    const course = await Course.create({
      title: title.trim(),
      description: description || "",
      category: category || "Other",
      level: level || "Beginner",
      video: video || "",
      blog: blog || "",
      image: imagePath,
      file: filePath,
      fileName,
    });

    res.status(201).json({
      message: "Course added successfully",
      course,
    });
  } catch (error) {
    console.error("Add Course Error:", error);

    res.status(500).json({
      message: error.message || "Unable to add course",
    });
  }
});

// GET ALL COURSES
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      courses,
    });
  } catch (error) {
    console.error("Fetch Courses Error:", error);

    res.status(500).json({
      message: "Unable to fetch courses",
    });
  }
});

// GET SINGLE COURSE
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      course,
    });
  } catch (error) {
    console.error("Get Course Error:", error);

    res.status(500).json({
      message: "Unable to fetch course",
    });
  }
});

// UPDATE COURSE
router.put("/:id", courseUpload, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      level,
      video,
      blog,
      image,
    } = req.body;

    const updateData = {};

    if (title !== undefined) {
      updateData.title = title.trim();
    }

    if (description !== undefined) {
      updateData.description = description;
    }

    if (category !== undefined) {
      updateData.category = category;
    }

    if (level !== undefined) {
      updateData.level = level;
    }

    if (video !== undefined) {
      updateData.video = video;
    }

    if (blog !== undefined) {
      updateData.blog = blog;
    }

    // Online image URL
    if (image !== undefined) {
      updateData.image = image;
    }

    const uploadedImage = req.files?.courseImage?.[0];
    const uploadedFile = req.files?.file?.[0];

    // New uploaded image takes priority over URL
    if (uploadedImage) {
      updateData.image =
        `/uploads/courseImages/${uploadedImage.filename}`;
    }

    // Update course material only when a new file is selected
    if (uploadedFile) {
      updateData.file =
        `/uploads/courseFiles/${uploadedFile.filename}`;

      updateData.fileName = uploadedFile.originalname;
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    console.error("Update Course Error:", error);

    res.status(500).json({
      message: error.message || "Unable to update course",
    });
  }
});

// DELETE COURSE
router.delete("/:id", async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    res.status(200).json({
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error("Delete Course Error:", error);

    res.status(500).json({
      message: "Unable to delete course",
    });
  }
});

// MULTER ERROR HANDLER
router.use((error, req, res, next) => {
  console.error("Course Upload Error:", error);

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      message: error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "Course upload failed",
    });
  }

  next();
});

module.exports = router;
