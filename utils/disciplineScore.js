/**
 * Intizom.ai — Discipline Score Algorithm
 * Score: 0-100
 */

const calculateDisciplineScore = ({
  completedTasks,
  totalTasks,
  streakDays,
  checkinConsistency, // 0-1 (percentage of days checked in last 30 days)
  missedDays,
}) => {
  if (totalTasks === 0) return 0;

  const taskRatio = completedTasks / totalTasks; // 0-1

  const taskScore = taskRatio * 40;              // max 40 pts
  const streakScore = Math.min(streakDays * 2, 25); // max 25 pts
  const consistencyScore = checkinConsistency * 25; // max 25 pts
  const penaltyScore = Math.min(missedDays * 3, 10); // max -10 pts

  const raw = taskScore + streakScore + consistencyScore - penaltyScore;
  return Math.max(0, Math.min(100, Math.round(raw)));
};

/**
 * Determine AI coach mode based on score
 */
const getCoachMode = (score) => {
  if (score < 40) return "motivator";
  if (score < 70) return "analyst";
  return "challenger";
};

/**
 * Get score tier label
 */
const getScoreTier = (score) => {
  if (score >= 90) return { label: "LEGENDARY", emoji: "🏆", color: "#FFD700" };
  if (score >= 75) return { label: "ELITE", emoji: "💎", color: "#00D4FF" };
  if (score >= 55) return { label: "SOLID", emoji: "🔥", color: "#FF6B35" };
  if (score >= 35) return { label: "GROWING", emoji: "📈", color: "#4CAF50" };
  return { label: "STARTER", emoji: "🌱", color: "#9E9E9E" };
};

/**
 * Calculate streak after new checkin
 */
const calculateStreak = (lastCheckinDate, currentStreak) => {
  if (!lastCheckinDate) return 1;

  const today = new Date();
  const last = new Date(lastCheckinDate);

  today.setHours(0, 0, 0, 0);
  last.setHours(0, 0, 0, 0);

  const diffDays = Math.floor((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return currentStreak + 1; // consecutive
  if (diffDays === 0) return currentStreak;     // same day
  return 1;                                      // streak broken
};

module.exports = {
  calculateDisciplineScore,
  getCoachMode,
  getScoreTier,
  calculateStreak,
};
