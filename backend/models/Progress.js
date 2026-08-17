const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  weight: Number,
  bmi: Number,
  waterIntake: { type: Number, default: 0 },
  workoutCompleted: { type: Boolean, default: false },
  exerciseName: String,
  durationMinutes: { type: Number, default: 30 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Progress", progressSchema);
