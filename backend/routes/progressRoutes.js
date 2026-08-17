const router = require("express").Router();
const Progress = require("../models/Progress");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, async (req, res) => {
  try {
    const rows = await Progress.find({ userId: req.user.id }).sort({ date: 1 });
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/", auth, async (req, res) => {
  try {
    const row = await Progress.create({ ...req.body, userId: req.user.id });
    res.status(201).json(row);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Add water to today's progress. This keeps the dashboard's daily total persistent.
router.post("/water", auth, async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!amount || amount <= 0 || amount > 5) {
      return res.status(400).json({ message: "Enter a water amount between 0.1 and 5 L" });
    }
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    let row = await Progress.findOne({
      userId: req.user.id,
      date: { $gte: start, $lt: end }
    }).sort({ date: -1 });

    if (!row) {
      row = await Progress.create({ userId: req.user.id, waterIntake: amount });
    } else {
      row.waterIntake = (row.waterIntake || 0) + amount;
      await row.save();
    }
    res.json(row);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get("/summary", auth, async (req, res) => {
  try {
    const rows = await Progress.find({ userId: req.user.id }).sort({ date: 1 });
    const completed = rows.filter(r => r.workoutCompleted);
    const totalMinutes = completed.reduce((s, r) => s + (r.durationMinutes || 0), 0);
    const latestWeight = [...rows].reverse().find(r => r.weight != null)?.weight ?? null;
    res.json({
      totalWorkouts: completed.length,
      totalMinutes,
      latestWeight,
      currentStreak: calculateStreak(completed)
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

function calculateStreak(rows) {
  const days = new Set(rows.map(r => new Date(r.date).toISOString().slice(0, 10)));
  let streak = 0;
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (days.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

module.exports = router;
