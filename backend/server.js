
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const skillRoutes = require("./routes/skillRoutes");
const requestRoutes = require("./routes/requestRoutes");
const courseRoutes = require("./routes/courseRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================
// CREATE UPLOAD FOLDERS
// =====================================

const uploadsPath = path.join(__dirname, "uploads");

const uploadFolders = [
  "courseFiles",
  "courseImages",
  "skillFiles",
  "skillImages",
  "skillVideos",
];

uploadFolders.forEach((folder) => {
  fs.mkdirSync(path.join(uploadsPath, folder), {
    recursive: true,
  });
});

// =====================================
// SERVE UPLOADED FILES
// =====================================

app.use(
  "/uploads",
  express.static(uploadsPath)
);

// =====================================
// API ROUTES
// =====================================

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/files", fileRoutes);

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
  res.send("SkillSwap Hub Backend is Running!");
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    message: err.message || "An unexpected server error occurred",
  });
});

// =====================================
// DATABASE CONNECTION AND SERVER START
// =====================================

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Atlas Connected Successfully");

    const User = require("./models/User");
    const bcrypt = require("bcryptjs");

    // CREATE DEFAULT ADMIN
    try {
      const adminEmail = "admin@gmail.com";

      const existingAdmin = await User.findOne({
        email: adminEmail,
      });

      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(
          "Admin@123",
          10
        );

        await User.create({
          name: "Admin",
          email: adminEmail,
          password: hashedPassword,
          role: "admin",
          bio: "SkillSwap Hub Administrator",
        });

        console.log("Default Admin Created Successfully");
      } else if (existingAdmin.role !== "admin") {
        existingAdmin.role = "admin";
        await existingAdmin.save();

        console.log("Admin Role Updated Successfully");
      }

      // SET DEFAULT CLIENT ROLE
      await User.updateMany(
        {
          email: { $ne: adminEmail },
          role: { $exists: false },
        },
        {
          $set: { role: "client" },
        }
      );

    } catch (error) {
      console.log("Admin Setup Error:", error.message);
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Backend Server Running on Port ${PORT}`);
    });

  } catch (error) {
    console.error(
      "MongoDB Connection Error:",
      error.message
    );

    process.exit(1);
  }
}

startServer();
