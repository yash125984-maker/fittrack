const mongoose = require("mongoose");
const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: String,
  muscleGroup: String,
  difficulty: { type: String, default: "Beginner" },
  sets: { type: Number, default: 3 },
  repetitions: { type: String, default: "12" },
  instructions: String,
  tutorialUrl: String,
  equipment: String,
  caloriesPerMinute: { type: Number, default: 5 }
}, { timestamps: true });
module.exports = mongoose.model("Exercise", exerciseSchema);
