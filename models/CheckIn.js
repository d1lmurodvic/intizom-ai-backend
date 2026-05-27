const mongoose = require("mongoose");

const checkinSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },

    tasks: [
      {
        title: { type: String, required: true },
        completed: { type: Boolean, default: false },
      },
    ],

    completedTasksCount: { type: Number, default: 0 },
    totalTasksCount: { type: Number, default: 0 },

    mood: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },

    note: {
      type: String,
      maxlength: 500,
      default: "",
    },

    scoreGained: {
      type: Number,
      default: 0,
    },

    aiResponse: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

checkinSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("CheckIn", checkinSchema);
