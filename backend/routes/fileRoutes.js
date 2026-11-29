const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const Skill = require("../models/Skill");
const User = require("../models/User");
const Course = require("../models/Course");

const uploadsRoot = path.join(__dirname, "../uploads");

// Helper to get recursive files
function getFilesRecursively(dir, baseDir = uploadsRoot) {
  let results = [];
  if (!fs.existsSync(dir)) return results;

  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(filePath, baseDir));
    } else {
      const relPath = "/" + path.relative(path.join(__dirname, ".."), filePath).replace(/\\/g, "/");
      const folder = path.basename(dir);
      results.push({
        name: file,
        folder,
        path: relPath,
        fullPath: filePath,
        size: stat.size,
        createdAt: stat.birthtime || stat.mtime,
      });
    }
  });
  return results;
}

// GET ALL FILES (FOR ADMIN)
router.get("/", async (req, res) => {
  try {
    const files = getFilesRecursively(uploadsRoot);

    // Also enrich with linked skill or user information
    const [skills, users, courses] = await Promise.all([
      Skill.find({ file: { $ne: "" } }).select("title file userName user"),
      User.find({ profileImage: { $ne: "" } }).select("name email profileImage"),
      Course.find({ file: { $ne: "" } }).select("title file"),
    ]);

    const enrichedFiles = files.map((file) => {
      const linkedSkill = skills.find((s) => s.file && s.file.includes(file.name));
      const linkedUser = users.find((u) => u.profileImage && u.profileImage.includes(file.name));
      const linkedCourse = courses.find((c) => c.file && c.file.includes(file.name));

      let linkedTo = "Uploaded Material";
      let uploader = "System";

      if (linkedSkill) {
        linkedTo = `Skill: ${linkedSkill.title}`;
        uploader = linkedSkill.userName || "User";
      } else if (linkedUser) {
        linkedTo = `Profile: ${linkedUser.name}`;
        uploader = linkedUser.name;
      } else if (linkedCourse) {
        linkedTo = `Course: ${linkedCourse.title}`;
        uploader = "Admin";
      }

      return {
        ...file,
        linkedTo,
        uploader,
      };
    });

    res.status(200).json({ files: enrichedFiles });
  } catch (error) {
    console.error("Fetch files error:", error);
    res.status(500).json({ message: "Unable to fetch files", error: error.message });
  }
});

// DOWNLOAD FILE
router.get("/download/:folder/:filename", (req, res) => {
  try {
    const { folder, filename } = req.params;
    // Prevent directory traversal
    const safeFilename = path.basename(filename);
    const safeFolder = path.basename(folder);
    const filePath = path.join(uploadsRoot, safeFolder, safeFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.download(filePath, safeFilename);
  } catch (error) {
    console.error("Download file error:", error);
    res.status(500).json({ message: "Error downloading file" });
  }
});

// DELETE FILE (FOR ADMIN)
router.delete("/:folder/:filename", async (req, res) => {
  try {
    const { folder, filename } = req.params;
    const safeFilename = path.basename(filename);
    const safeFolder = path.basename(folder);
    const filePath = path.join(uploadsRoot, safeFolder, safeFilename);
    const relPathPattern = new RegExp(safeFilename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Clean up references in DB
    await Promise.all([
      Skill.updateMany({ file: relPathPattern }, { $set: { file: "", fileName: "", fileSize: 0 } }),
      User.updateMany({ profileImage: relPathPattern }, { $set: { profileImage: "" } }),
      Course.updateMany({ file: relPathPattern }, { $set: { file: "", fileName: "" } }),
    ]);

    res.status(200).json({ message: "File deleted successfully" });
  } catch (error) {
    console.error("Delete file error:", error);
    res.status(500).json({ message: "Unable to delete file", error: error.message });
  }
});

module.exports = router;
