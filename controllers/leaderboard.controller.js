const User = require("../models/User");

// GET /api/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const { type = "score", limit = 20 } = req.query;

    let sortField = {};
    if (type === "score") sortField = { disciplineScore: -1 };
    else if (type === "streak") sortField = { streakDays: -1 };
    else if (type === "checkins") sortField = { totalCheckins: -1 };

    const users = await User.find({})
      .select("username avatar disciplineScore streakDays longestStreak totalCheckins")
      .sort(sortField)
      .limit(Number(limit));

    // Add rank
    const ranked = users.map((user, index) => ({
      rank: index + 1,
      ...user.toJSON(),
    }));

    // Get current user rank
    let myRank = null;
    if (req.user) {
      const myPosition = ranked.findIndex(
        (u) => u._id.toString() === req.user._id.toString()
      );
      myRank = myPosition !== -1 ? myPosition + 1 : null;
    }

    res.json({ leaderboard: ranked, myRank, type });
  } catch (err) {
    res.status(500).json({ message: "Server xatosi" });
  }
};

module.exports = { getLeaderboard };
