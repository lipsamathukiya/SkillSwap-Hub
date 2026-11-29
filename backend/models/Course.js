const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      default: "Other",
      trim: true,
    },
    level: {
      type: String,
      default: "Beginner",
      trim: true,
    },
    video: {
      type: String,
      default: "",
    },
    blog: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
    file: {
      type: String,
      default: "",
    },
    fileName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
