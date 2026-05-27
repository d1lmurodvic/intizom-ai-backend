const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    language: {
      type: String,
      enum: ["uz", "ru", "en"],
      default: "uz",
    },
    avatar: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      maxlength: 160,
      default: "",
    },

    // Discipline Score
    disciplineScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    streakDays: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    totalCheckins: {
      type: Number,
      default: 0,
    },
    lastCheckinDate: {
      type: Date,
      default: null,
    },

    // Goals
    goals: [
      {
        title: { type: String, required: true },
        description: { type: String, default: "" },
        isCompleted: { type: Boolean, default: false },
        completedAt: { type: Date, default: null },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // Score history (last 30 days)
    scoreHistory: [
      {
        date: { type: Date },
        score: { type: Number },
      },
    ],

    refreshToken: { type: String, default: null },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
