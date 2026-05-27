const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth.middleware");
const {
  getMe,
  getByUsername,
  updateProfile,
  getGoals,
  addGoal,
  updateGoal,
  deleteGoal,
} = require("../controllers/user.controller");

router.get("/me", protect, getMe);
router.patch("/me", protect, updateProfile);
router.get("/me/goals", protect, getGoals);
router.post("/me/goals", protect, addGoal);
router.patch("/me/goals/:goalId", protect, updateGoal);
router.delete("/me/goals/:goalId", protect, deleteGoal);
router.get("/:username", protect, getByUsername);

module.exports = router;
