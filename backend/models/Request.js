const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    learner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Normal skill request
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Skill",
      default: null,
    },

    // Official course request
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },

    // Normal skill provider (Official Course ma provider nathi)
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },

    message: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Request ma Skill athva Course mathi ek j hovu joie
requestSchema.pre("validate", function () {
  if (!this.skill && !this.course) {
    this.invalidate("skill", "Either skill or course is required");
  }

  if (this.skill && this.course) {
    this.invalidate("course", "A request cannot contain both skill and course");
  }

  if (this.skill && !this.provider) {
    this.invalidate("provider", "Provider is required for skill requests");
  }
});

module.exports = mongoose.model("Request", requestSchema);