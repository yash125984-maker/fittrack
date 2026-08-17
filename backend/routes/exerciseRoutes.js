const router = require("express").Router();
const Exercise = require("../models/Exercise");
const auth = require("../middleware/authMiddleware");

router.get("/", async (req, res) => {
  const exercises = await Exercise.find().sort({ name: 1 });
  res.json(exercises);
});

router.post("/", auth, async (req, res) => {
  const exercise = await Exercise.create(req.body);
  res.status(201).json(exercise);
});

router.put("/:id", auth, async (req, res) => {
  const exercise = await Exercise.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(exercise);
});

router.delete("/:id", auth, async (req, res) => {
  await Exercise.findByIdAndDelete(req.params.id);
  res.json({ message: "Exercise deleted" });
});

module.exports = router;