const CheckIn = require("../models/CheckIn");
const User = require("../models/User");
const {
  calculateDisciplineScore,
  calculateStreak,
  getCoachMode,
  getScoreTier,
} = require("../utils/disciplineScore");
const { getAICoachResponse } = require("../utils/aiCoach");

// POST /api/checkin
const createCheckin = async (req, res) => {
  try {
    const { tasks, mood, note } = req.body;
    const userId = req.user._id;

    // Check if already checked in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await CheckIn.findOne({ user: userId, date: today });
    if (existing) {
      return res.status(400).json({ message: "Bugun allaqachon check-in qilgansiz" });
    }

    const user = await User.findById(userId);
    const completedTasks = tasks.filter((t) => t.completed).length;
    const totalTasks = tasks.length;

    // Calculate streak
    const newStreak = calculateStreak(user.lastCheckinDate, user.streakDays);

    // Get checkin consistency (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentCheckins = await CheckIn.countDocuments({
      user: userId,
      date: { $gte: thirtyDaysAgo },
    });
    const checkinConsistency = recentCheckins / 30;

    // Missed days (streak broken = missedDays)
    const missedDays = newStreak === 1 && user.streakDays > 0 ? 1 : 0;

    // Calculate score
    const scoreGained = calculateDisciplineScore({
      completedTasks,
      totalTasks,
      streakDays: newStreak,
      checkinConsistency,
      missedDays,
    });

    // Get AI coach response
    const coachMode = getCoachMode(scoreGained);
    const aiResponse = await getAICoachResponse({
      score: scoreGained,
      mode: coachMode,
      streak: newStreak,
      completedTasks,
      totalTasks,
      mood,
      note,
      language: user.language,
      username: user.username,
    });

    // Save checkin
    const checkin = await CheckIn.create({
      user: userId,
      date: today,
      tasks,
      completedTasksCount: completedTasks,
      totalTasksCount: totalTasks,
      mood,
      note,
      scoreGained,
      aiResponse,
    });

    // Update user stats
    const newScore = Math.round(
      (user.disciplineScore * 0.7 + scoreGained * 0.3)
    ); // rolling average

    await User.findByIdAndUpdate(userId, {
      disciplineScore: Math.min(100, newScore),
      streakDays: newStreak,
      longestStreak: Math.max(user.longestStreak, newStreak),
      totalCheckins: user.totalCheckins + 1,
      lastCheckinDate: today,
      $push: {
        scoreHistory: {
          $each: [{ date: today, score: scoreGained }],
          $slice: -30, // keep last 30 days
        },
      },
    });

    res.status(201).json({
      message: "Check-in muvaffaqiyatli! 🎯",
      checkin,
      scoreGained,
      newStreak,
      tier: getScoreTier(scoreGained),
      aiResponse,
      coachMode,
    });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi", error: err.message });
  }
};

// GET /api/checkin/history
const getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const checkins = await CheckIn.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CheckIn.countDocuments({ user: req.user._id });

    res.json({ checkins, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

// GET /api/checkin/today
const getTodayCheckin = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkin = await CheckIn.findOne({ user: req.user._id, date: today });
    res.json({ checkin, hasCheckedIn: !!checkin });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

module.exports = { createCheckin, getHistory, getTodayCheckin };
