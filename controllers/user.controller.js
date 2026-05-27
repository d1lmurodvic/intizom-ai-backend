const User = require("../models/User");

// GET /api/users/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password -refreshToken");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// GET /api/users/:username
const getByUsername = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select(
      "username avatar bio disciplineScore streakDays longestStreak totalCheckins scoreHistory createdAt"
    );
    if (!user) {
      return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// PATCH /api/users/me
const updateProfile = async (req, res) => {
  try {
    const { bio, avatar, language } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { bio, avatar, language },
      { new: true, runValidators: true }
    ).select("-password -refreshToken");
    res.json({ message: "Profil yangilandi", user: updated });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi", error: err.message });
  }
};

// GET /api/users/me/goals
const getGoals = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("goals");
    res.json(user.goals);
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// POST /api/users/me/goals
const addGoal = async (req, res) => {
  try {
    const { title, description } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { goals: { title, description } } },
      { new: true }
    ).select("goals");
    res.status(201).json({ message: "Maqsad qo'shildi! 🎯", goals: user.goals });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// PATCH /api/users/me/goals/:goalId
const updateGoal = async (req, res) => {
  try {
    const { isCompleted } = req.body;
    const user = await User.findOneAndUpdate(
      { _id: req.user._id, "goals._id": req.params.goalId },
      {
        $set: {
          "goals.$.isCompleted": isCompleted,
          "goals.$.completedAt": isCompleted ? new Date() : null,
        },
      },
      { new: true }
    ).select("goals");
    res.json({ message: "Maqsad yangilandi", goals: user.goals });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// DELETE /api/users/me/goals/:goalId
const deleteGoal = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { goals: { _id: req.params.goalId } },
    });
    res.json({ message: "Maqsad o'chirildi" });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

module.exports = { getMe, getByUsername, updateProfile, getGoals, addGoal, updateGoal, deleteGoal };
