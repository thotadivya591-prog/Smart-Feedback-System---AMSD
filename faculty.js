const express = require("express");
const Response = require("../models/Response");
const Course = require("../models/Course");
const Form = require("../models/Form");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get Faculty Courses
router.get("/courses", protect(["faculty"]), async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Forms
router.get("/forms", protect(["faculty"]), async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    const courseIds = courses.map((c) => c._id);
    const forms = await Form.find({ course: { $in: courseIds } }).populate("course", "courseName");
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Responses
router.get("/responses", protect(["faculty"]), async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    const courseIds = courses.map((c) => c._id);
    const forms = await Form.find({ course: { $in: courseIds } });
    const formIds = forms.map((f) => f._id);
    const responses = await Response.find({ form: { $in: formIds } })
      .populate("form", "title")
      .populate("student", "name");
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Analytics (real data)
router.get("/analytics", protect(["faculty"]), async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    const courseIds = courses.map((c) => c._id);
    const forms = await Form.find({ course: { $in: courseIds } });
    const formIds = forms.map((f) => f._id);
    const responses = await Response.find({ form: { $in: formIds } }).lean();

    const ratingDist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalRating = 0, ratingCount = 0;

    responses.forEach((r) => {
      r.answers.forEach((a) => {
        const val = parseInt(a.answer);
        if (!isNaN(val) && val >= 1 && val <= 5) {
          ratingDist[val]++;
          totalRating += val;
          ratingCount++;
        }
      });
    });

    const averageRating = ratingCount > 0 ? (totalRating / ratingCount).toFixed(2) : 0;
    const barData = Object.entries(ratingDist).map(([rating, count]) => ({ rating, count }));
    const pieData = [
      { name: "Excellent (5)", value: ratingDist[5] },
      { name: "Good (4)", value: ratingDist[4] },
      { name: "Average (3)", value: ratingDist[3] },
      { name: "Poor (1-2)", value: ratingDist[1] + ratingDist[2] },
    ];

    res.json({ averageRating, barData, pieData, totalResponses: responses.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Faculty Stats
router.get("/stats", protect(["faculty"]), async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.user.id });
    const courseIds = courses.map((c) => c._id);
    const forms = await Form.find({ course: { $in: courseIds } });
    const formIds = forms.map((f) => f._id);
    const totalResponses = await Response.countDocuments({ form: { $in: formIds } });
    res.json({ totalCourses: courses.length, totalForms: forms.length, totalResponses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;