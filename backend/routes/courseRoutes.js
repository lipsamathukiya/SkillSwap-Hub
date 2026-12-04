const express = require("express");
const router = express.Router();
const Course = require("../models/Course");
const upload = require("../middleware/upload");

// ADD COURSE (CRUD - CREATE)
router.post("/", upload.single("file"), async (req, res) => {
  try {
    const { title, description, category, level, video, blog, image } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Course title is required",
      });
    }

    let filePath = "";
    let fileName = "";
    if (req.file) {
      filePath = `/uploads/courseFiles/${req.file.filename}`;
      fileName = req.file.originalname;
    }

    const course = await Course.create({
      title,
      description: description || "",
      category: category || "Other",
      level: level || "Beginner",
      video: video || "",
      blog: blog || "",
      image: image || "",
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
      message: "Unable to add course",
      error: error.message,
    });
  }
});

// GET ALL COURSES (CRUD - READ)
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.status(200).json({ courses });
  } catch (error) {
    console.error("Fetch Courses Error:", error);
    res.status(500).json({
      message: "Unable to fetch courses",
    });
  }
});

// GET SINGLE COURSE (CRUD - READ ONE)
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json({ course });
  } catch (error) {
    console.error("Get Course Error:", error);
    res.status(500).json({ message: "Unable to fetch course" });
  }
});

// UPDATE COURSE (CRUD - UPDATE)
router.put("/:id", upload.single("file"), async (req, res) => {
  try {
    const { title, description, category, level, video, blog, image } = req.body;
    const updateData = {};
    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (level !== undefined) updateData.level = level;
    if (video !== undefined) updateData.video = video;
    if (blog !== undefined) updateData.blog = blog;
    if (image !== undefined) updateData.image = image;

    if (req.file) {
      updateData.file = `/uploads/courseFiles/${req.file.filename}`;
      updateData.fileName = req.file.originalname;
    }

    const course = await Course.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.status(200).json({
      message: "Course updated successfully",
      course,
    });
  } catch (error) {
    console.error("Update Course Error:", error);
    res.status(500).json({ message: "Unable to update course", error: error.message });
  }
});

// DELETE COURSE (CRUD - DELETE)
router.delete("/:id", async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.status(200).json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete Course Error:", error);
    res.status(500).json({ message: "Unable to delete course" });
  }
});

module.exports = router;
