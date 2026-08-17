const router = require("express").Router();
const Exercise = require("../models/Exercise");
const Progress = require("../models/Progress");
const Workout = require("../models/Workout");
const auth = require("../middleware/authMiddleware");

const dayBounds = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) throw new Error("Invalid date");
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  return { start, end };
};

const calories = (duration, weight) => Math.max(0, Number(duration) || 0) * 5 * Math.max(1, Number(weight) || 1);

router.get("/recommend", auth, async (req, res) => {
  try {
    const goal = req.query.goal || "General Fitness";
    const level = req.query.level || "Beginner";
    const pattern = goal === "Weight Loss" ? /Cardio|HIIT/i : goal === "Flexibility" ? /Mobility|Flexibility/i : goal === "Endurance" ? /Cardio|Endurance/i : /Strength|Core/i;
    let exercises = await Exercise.find({
      difficulty: level,
      $or: [{ category: pattern }, { muscleGroup: /Full Body|Core/i }]
    }).limit(8);
    if (!exercises.length) exercises = await Exercise.find({ difficulty: level }).limit(8);
    if (!exercises.length) exercises = await Exercise.find().limit(8);
    res.json({ plan: `${level} ${goal} Plan`, duration: 30, exercises });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/", auth, async (req, res) => {
  try {
    const { start, end } = dayBounds(req.query.date);
    const workouts = await Workout.find({ user: req.user.id, date: { $gte: start, $lt: end } }).sort({ date: -1 });
    const totalCaloriesBurnt = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);
    res.json({ todaysWorkouts: workouts, totalCaloriesBurnt });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.post("/", auth, async (req, res) => {
  try {
    const { category, workoutName, sets, reps, weight, duration, date } = req.body;
    if (!category || !workoutName) return res.status(400).json({ message: "Category and workout name are required" });
    const doc = await Workout.create({
      user: req.user.id,
      category,
      workoutName,
      sets: Number(sets) || 3,
      reps: Number(reps) || 12,
      weight: Number(weight) || 0,
      duration: Number(duration) || 30,
      caloriesBurned: calories(duration, weight),
      date: date ? new Date(date) : new Date()
    });
    res.status(201).json(doc);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/bulk", auth, async (req, res) => {
  try {
    const { workoutString } = req.body;
    if (!workoutString) return res.status(400).json({ message: "Workout string is missing" });
    const lines = workoutString.split(";").map(s => s.trim()).filter(Boolean);
    const parsed = [];
    let currentCategory = "General";
    for (const block of lines) {
      const parts = block.split("\n").map(s => s.trim()).filter(Boolean);
      if (parts[0]?.startsWith("#")) {
        currentCategory = parts[0].slice(1).trim() || "General";
        if (parts.length < 5) continue;
        const name = (parts[1] || "").replace(/^-/, "").trim();
        const setsMatch = parts[2]?.match(/(\d+)\s*sets?/i);
        const repsMatch = parts[2]?.match(/(\d+)\s*reps?/i);
        const weightMatch = parts[3]?.match(/([\d.]+)\s*kg/i);
        const durationMatch = parts[4]?.match(/([\d.]+)\s*min/i);
        if (name) parsed.push({ category: currentCategory, workoutName: name, sets: Number(setsMatch?.[1]) || 3, reps: Number(repsMatch?.[1]) || 12, weight: Number(weightMatch?.[1]) || 0, duration: Number(durationMatch?.[1]) || 30 });
      }
    }
    if (!parsed.length) return res.status(400).json({ message: "Use: #Category; -Workout Name\n-3 setsX12 reps\n-20 kg\n-30 min" });
    const docs = await Workout.insertMany(parsed.map(w => ({ ...w, user: req.user.id, caloriesBurned: calories(w.duration, w.weight) })));
    res.status(201).json({ message: "Workouts added successfully", workouts: docs });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/complete", auth, async (req, res) => {
  try {
    const name = req.body.exerciseName || req.body.workoutName || "Recommended Workout";
    const start = new Date(); start.setHours(0,0,0,0);
    const end = new Date(start); end.setDate(end.getDate()+1);
    const duplicate = await Progress.findOne({ userId: req.user.id, workoutCompleted: true, exerciseName: name, date: { $gte: start, $lt: end } });
    if (duplicate) return res.status(409).json({ message: "This recommended workout is already completed today." });
    const duration = Number(req.body.durationMinutes ?? req.body.duration) || 30;
    const weight = Number(req.body.weight) || 0;
    const workout = await Workout.create({
      user: req.user.id,
      category: req.body.category || "Recommended",
      workoutName: req.body.workoutName || name,
      sets: Number(req.body.sets) || 3,
      reps: Number(req.body.reps) || 12,
      weight,
      duration,
      caloriesBurned: calories(duration, weight)
    });
    const progress = await Progress.create({ userId: req.user.id, workoutCompleted: true, weight, bmi: req.body.bmi, waterIntake: Number(req.body.waterIntake) || 0, exerciseName: name, durationMinutes: duration });
    res.status(201).json({ message: "Workout completed", workout, progress });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
