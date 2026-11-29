const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadsRoot = path.join(__dirname, "../uploads");
const profileImagesDir = path.join(uploadsRoot, "profileImages");
const skillFilesDir = path.join(uploadsRoot, "skillFiles");
const coursesDir = path.join(uploadsRoot, "courseFiles");

// Ensure directories exist
[uploadsRoot, profileImagesDir, skillFilesDir, coursesDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profileImage") {
      cb(null, profileImagesDir);
    } else if (file.fieldname === "courseFile") {
      cb(null, coursesDir);
    } else {
      cb(null, skillFilesDir);
    }
  },
  filename: (req, file, cb) => {
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueName = `${Date.now()}-${sanitizedOriginalName}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [
    ".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg",
    ".pdf", ".doc", ".docx", ".txt", ".ppt", ".pptx", ".xls", ".xlsx", ".zip"
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} is not allowed. Please upload an image, PDF, or document.`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB
  },
});

module.exports = upload;
