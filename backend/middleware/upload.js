
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadsRoot = path.join(__dirname, "../uploads");

const profileImagesDir = path.join(uploadsRoot, "profileImages");
const skillFilesDir = path.join(uploadsRoot, "skillFiles");
const coursesDir = path.join(uploadsRoot, "courseFiles");

// Create upload folders if they do not exist
[
  uploadsRoot,
  profileImagesDir,
  skillFilesDir,
  coursesDir,
].forEach((dir) => {
  fs.mkdirSync(dir, { recursive: true });
});

// File storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const destinations = {
      profileImage: profileImagesDir,
      courseFile: coursesDir,
      file: skillFilesDir,
    };

    const destination = destinations[file.fieldname];

    if (!destination) {
      return cb(
        new multer.MulterError(
          "LIMIT_UNEXPECTED_FILE",
          file.fieldname
        )
      );
    }

    cb(null, destination);
  },

  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(
      /[^a-zA-Z0-9.-]/g,
      "_"
    );

    const uniqueName = `${Date.now()}-${safeName}`;

    cb(null, uniqueName);
  },
});

// Allowed file extensions
const allowedExtensions = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
  ".doc",
  ".docx",
  ".txt",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".zip",
];

// File validation
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) {
    return cb(
      new Error(`File type ${ext || "unknown"} is not allowed.`)
    );
  }

  cb(null, true);
};

// Multer configuration
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },
});

module.exports = upload;
