const express = require("express");
const router = express.Router();

const { signupUser } = require("../controllers/signupController");
const { loginUser } = require("../controllers/loginController");
const {
  getAllUsers,
  getUserById,
  updateUserProfile,
  updateUserRole,
  deleteUser,
  updateProfileImage,
} = require("../controllers/userController");
const upload = require("../middleware/upload");

router.post("/signup", signupUser);
router.post("/login", loginUser);

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUserProfile);
router.patch("/role/:id", updateUserRole);
router.post("/profile-image/:id", upload.single("profileImage"), updateProfileImage);
router.delete("/:id", deleteUser);

module.exports = router;
