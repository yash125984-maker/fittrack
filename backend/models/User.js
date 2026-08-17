const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  age: Number,
  gender: String,
  height: Number,
  weight: Number,
  targetWeight: Number,
  waterGoal: { type: Number, default: 2.5 },
  fitnessGoal: { type: String, default: "General Fitness" },
  fitnessLevel: { type: String, default: "Beginner" }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
