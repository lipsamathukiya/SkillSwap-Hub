
const Request = require("../models/Request");
const Skill = require("../models/Skill");
const Course = require("../models/Course");

// GET ALL REQUESTS
const getRequests = async (req, res) => {
  try {
    const filter = {};

    if (req.query.learner) filter.learner = req.query.learner;
    if (req.query.provider) filter.provider = req.query.provider;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.skill) filter.skill = req.query.skill;
    if (req.query.course) filter.course = req.query.course;

    const requests = await Request.find(filter)
      .populate("learner", "name email profileImage")
      .populate("provider", "name email profileImage")
      .populate("skill", "title category level description file fileName")
      .populate(
        "course",
        "title category level description video blog image file fileName"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({ requests });
  } catch (error) {
    console.error("Get Requests Error:", error);

    res.status(500).json({
      message: "Unable to fetch requests",
    });
  }
};

// CREATE REQUEST
const createRequest = async (req, res) => {
  try {
    const { learner, skill, course, provider, message } = req.body;

    if (!learner) {
      return res.status(400).json({
        message: "Learner is required",
      });
    }

    // OFFICIAL COURSE REQUEST
    if (course) {
      const courseExists = await Course.findById(course);

      if (!courseExists) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      const existingRequest = await Request.findOne({
        learner,
        course,
        status: { $in: ["Pending", "Accepted"] },
      });

      if (existingRequest) {
        return res.status(400).json({
          message:
            existingRequest.status === "Accepted"
              ? "You have already been accepted for this course"
              : "You have already requested this course",
        });
      }

      const newRequest = await Request.create({
        learner,
        course,
        message: message || "",
      });

      const populatedRequest = await Request.findById(newRequest._id)
        .populate("learner", "name email profileImage")
        .populate(
          "course",
          "title category level description video blog image file fileName"
        );

      return res.status(201).json({
        message: "Course request sent successfully",
        request: populatedRequest,
      });
    }

    // NORMAL SKILL REQUEST
    if (!skill || !provider) {
      return res.status(400).json({
        message: "Skill and provider are required",
      });
    }

    if (String(learner) === String(provider)) {
      return res.status(400).json({
        message: "You cannot request your own skill",
      });
    }

    const skillExists = await Skill.findById(skill);

    if (!skillExists) {
      return res.status(404).json({
        message: "Skill not found",
      });
    }

    const existingRequest = await Request.findOne({
      learner,
      skill,
      status: { $in: ["Pending", "Accepted"] },
    });

    if (existingRequest) {
      return res.status(400).json({
        message:
          existingRequest.status === "Accepted"
            ? "Your request for this skill has already been accepted!"
            : "You have already sent a pending request for this skill",
      });
    }

    const newRequest = await Request.create({
      learner,
      skill,
      provider,
      message: message || "",
    });

    const populatedRequest = await Request.findById(newRequest._id)
      .populate("learner", "name email profileImage")
      .populate("provider", "name email profileImage")
      .populate("skill", "title category level description file fileName");

    return res.status(201).json({
      message: "Exchange request sent successfully",
      request: populatedRequest,
    });
  } catch (error) {
    console.error("Create Request Error:", error);

    res.status(500).json({
      message: "Unable to create request",
      error: error.message,
    });
  }
};

// UPDATE REQUEST STATUS
const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Invalid request status",
      });
    }

    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate("learner", "name email profileImage")
      .populate("provider", "name email profileImage")
      .populate("skill", "title category level description file fileName")
      .populate(
        "course",
        "title category level description video blog image file fileName"
      );

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    res.status(200).json({
      message: `Request ${status.toLowerCase()} successfully`,
      request,
    });
  } catch (error) {
    console.error("Update Request Status Error:", error);

    res.status(500).json({
      message: "Unable to update request status",
    });
  }
};

// DELETE REQUEST
const deleteRequest = async (req, res) => {
  try {
    const request = await Request.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    res.status(200).json({
      message: "Request deleted successfully",
    });
  } catch (error) {
    console.error("Delete Request Error:", error);

    res.status(500).json({
      message: "Unable to delete request",
    });
  }
};

module.exports = {
  getRequests,
  createRequest,
  updateRequestStatus,
  deleteRequest,
};
