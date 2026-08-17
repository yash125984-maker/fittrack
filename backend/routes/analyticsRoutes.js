const router = require("express").Router();
const Workout = require("../models/Workout");
const Progress = require("../models/Progress");
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

const bounds = (d) => {
  const x = new Date(d);
  const start = new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const end = new Date(x.getFullYear(), x.getMonth(), x.getDate() + 1);
  return { start, end };
};

router.get("/dashboard", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    const now = new Date();
    const { start: today, end: tomorrow } = bounds(now);
    const todays = await Workout.find({ user: user._id, date: { $gte: today, $lt: tomorrow } });
    const all = await Workout.find({ user: user._id }).sort({ date: 1 });
    const totalCaloriesBurnt = all.reduce((s, w) => s + (w.caloriesBurned || 0), 0);
    const totalWorkouts = all.length;
    const avgCaloriesBurntPerWorkout = totalWorkouts ? totalCaloriesBurnt / totalWorkouts : 0;
    const categories = {};
    all.forEach(w => { categories[w.category] = (categories[w.category] || 0) + (w.caloriesBurned || 0); });
    const pieChartData = Object.entries(categories).map(([label, value], id) => ({ id, label, value }));
    const weeks = [], caloriesBurned = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const { start, end } = bounds(d);
      const rows = await Workout.find({ user: user._id, date: { $gte: start, $lt: end } }).select("caloriesBurned");
      weeks.push(d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" }));
      caloriesBurned.push(rows.reduce((s, w) => s + (w.caloriesBurned || 0), 0));
    }
    const recent = all.slice(-10).reverse();
    const progress = await Progress.find({ userId: user._id }).sort({ date: 1 });
    const completed = progress.filter(p => p.workoutCompleted);
    const totalMinutes = completed.reduce((s, p) => s + (p.durationMinutes || 0), 0);
    const daySet = new Set(completed.map(p => new Date(p.date).toISOString().slice(0, 10)));
    let streak = 0; const cursor = new Date(); cursor.setHours(0,0,0,0);
    while (daySet.has(cursor.toISOString().slice(0,10))) { streak++; cursor.setDate(cursor.getDate()-1); }
    res.json({
      user,
      totalCaloriesBurnt, totalWorkouts, avgCaloriesBurntPerWorkout,
      totalWeeksCaloriesBurnt: { weeks, caloriesBurned }, pieChartData,
      recentWorkouts: recent, totalMinutes, currentStreak: streak,
      todayWater: progress.filter(p => new Date(p.date) >= today && new Date(p.date) < tomorrow).reduce((s,p) => s + (p.waterIntake || 0), 0)
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
