const mongoose = require("mongoose");

const workoutPlanSchema = new mongoose.Schema({
  name: String,
  goal: String,
  difficulty: String,
  duration: Number,
  exercises: [{ type: mongoose.Schema.Types.ObjectId, ref: "Exercise" }]
}, { timestamps: true });

module.exports = mongoose.model("WorkoutPlan", workoutPlanSchema);