const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  category: { type: String, required: true, trim: true },
  workoutName: { type: String, required: true, trim: true },
  sets: { type: Number, default: 3 },
  reps: { type: Number, default: 12 },
  weight: { type: Number, default: 0 },
  duration: { type: Number, default: 30 },
  caloriesBurned: { type: Number, default: 0 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Workout", workoutSchema);
