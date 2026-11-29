const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const skillRoutes = require("./routes/skillRoutes");
const requestRoutes = require("./routes/requestRoutes");
const courseRoutes = require("./routes/courseRoutes");
const fileRoutes = require("./routes/fileRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Uploaded Files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Client & User Routes (Sign-up, Login, Profile)
app.use("/api/users", userRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Skills Routes (CRUD + Materials)
app.use("/api/skills", skillRoutes);

// Requests Routes (Exchange requests, Status)
app.use("/api/requests", requestRoutes);

// Courses Routes
app.use("/api/courses", courseRoutes);

// Files Management Routes
app.use("/api/files", fileRoutes);

app.get("/", (req, res) => {
  res.send("SkillSwap Hub Backend is Running!");
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(err.status || 500).json({
    message: err.message || "An unexpected server error occurred",
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB Atlas Connected Successfully");

    // Ensure default admin exists with role: 'admin'
    const User = require("./models/User");
    const Admin = require("./models/Admin");
    const bcrypt = require("bcryptjs");

    try {
      const adminEmail = "admin@gmail.com";
      const existingUserAdmin = await User.findOne({ email: adminEmail });
      if (!existingUserAdmin) {
        const hashedPassword = await bcrypt.hash("Admin@123", 10);
        await User.create({
          name: "Admin",
          email: adminEmail,
          password: hashedPassword,
          role: "admin",
          bio: "SkillSwap Hub Administrator",
        });
        console.log("Created default Admin user in MongoDB Users collection.");
      } else if (existingUserAdmin.role !== "admin") {
        existingUserAdmin.role = "admin";
        await existingUserAdmin.save();
      }

      // Also ensure existing users have role: 'client' if not set
      await User.updateMany(
        { email: { $ne: adminEmail }, role: { $exists: false } },
        { $set: { role: "client" } }
      );
    } catch (e) {
      console.log("Admin setup error:", e.message);
    }

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Backend Server Running on Port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Connection Error:", error.message);
  });
