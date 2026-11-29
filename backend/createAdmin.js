
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Admin = require("./models/Admin");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminName = "Admin";
    const adminEmail = "admin@gmail.com";
    const adminPassword = "Admin@123";

    const existingAdmin = await Admin.findOne({
      email: adminEmail,
    });

    if (existingAdmin) {
      console.log("Admin already exists!");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      adminPassword,
      10
    );

    const newAdmin = new Admin({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
    });

    await newAdmin.save();

    console.log("Admin Created Successfully!");
    console.log("Admin Email:", adminEmail);
  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
