const express = require("express");
const Form = require("../models/Form");
const Response = require("../models/Response");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get All Assigned Forms
router.get("/forms", protect(["student"]), async (req, res) => {
  try {
    const forms = await Form.find({ assignedTo: req.user.id, isActive: true })
      .populate("course", "courseName")
      // ✅ Fix: populate faculty inside course
      .populate({
        path: "course",
        populate: {
          path: "faculty",
          select: "name email",
        },
      });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Single Form by ID
router.get("/forms/:id", protect(["student"]), async (req, res) => {
  try {
    const form = await Form.findOne({ _id: req.params.id, assignedTo: req.user.id })
      // ✅ Fix: populate faculty inside course
      .populate({
        path: "course",
        populate: {
          path: "faculty",
          select: "name email",
        },
      });
    if (!form) return res.status(404).json({ message: "Form not found or not assigned to you" });
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Submit Feedback
router.post("/submit-feedback", protect(["student"]), async (req, res) => {
  try {
    const { form, answers, isAnonymous } = req.body;
    if (!form || !answers || answers.length === 0)
      return res.status(400).json({ message: "Form and answers are required" });

    const existing = await Response.findOne({ form, submittedBy: req.user.id });
    if (existing) return res.status(400).json({ message: "You already submitted this form" });

    const response = new Response({
      form,
      student: isAnonymous ? null : req.user.id,
      submittedBy: req.user.id,
      answers,
      isAnonymous,
    });
    await response.save();
    res.status(201).json({ message: "Feedback Submitted Successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Submitted Forms
router.get("/submitted", protect(["student"]), async (req, res) => {
  try {
    const responses = await Response.find({ submittedBy: req.user.id })
      .populate("form", "title");
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Student Stats
router.get("/stats", protect(["student"]), async (req, res) => {
  try {
    const [assignedForms, submittedForms] = await Promise.all([
      Form.countDocuments({ assignedTo: req.user.id, isActive: true }),
      Response.countDocuments({ submittedBy: req.user.id }),
    ]);
    const pendingForms = Math.max(0, assignedForms - submittedForms);
    res.json({ assignedForms, submittedForms, pendingForms });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;