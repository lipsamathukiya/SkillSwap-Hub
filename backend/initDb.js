const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const User = require("./models/User");
const Admin = require("./models/Admin");

async function init() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for DB initialization");

    const adminEmail = "admin@gmail.com";
    let adminUser = await User.findOne({ email: adminEmail });
    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    if (!adminUser) {
      adminUser = await User.create({
        name: "Admin",
        email: adminEmail,
        password: hashedPassword,
        role: "admin",
        bio: "SkillSwap Hub Administrator",
      });
      console.log("Created Admin in User collection:", adminUser.email, adminUser.role);
    } else {
      adminUser.role = "admin";
      adminUser.password = hashedPassword;
      await adminUser.save();
      console.log("Updated Admin in User collection:", adminUser.email, adminUser.role);
    }

    // Set role for other users to 'client'
    const updateResult = await User.updateMany(
      { email: { $ne: adminEmail } },
      { $set: { role: "client" } }
    );
    console.log("Updated clients role:", updateResult.modifiedCount);

    const users = await User.find().select("name email role");
    console.log("Current users in DB:", users);
  } catch (err) {
    console.error("Init DB Error:", err);
  } finally {
    await mongoose.disconnect();
  }
}

init();
