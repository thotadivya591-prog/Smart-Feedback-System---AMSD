const express = require("express");
const bcrypt = require("bcryptjs");
const Course = require("../models/Course");
const Form = require("../models/Form");
const User = require("../models/User");
const Response = require("../models/Response");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// ===== DASHBOARD STATS =====
router.get("/stats", protect(["admin"]), async (req, res) => {
  try {
    const [totalStudents, totalFaculty, totalForms, totalResponses, totalCourses, responses] =
      await Promise.all([
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "faculty" }),
        Form.countDocuments(),
        Response.countDocuments(),
        Course.countDocuments(),
        Response.find().lean(),
      ]);

    let ratingTotal = 0, ratingCount = 0;
    responses.forEach((r) => {
      r.answers.forEach((a) => {
        const val = parseFloat(a.answer);
        if (!isNaN(val) && val >= 1 && val <= 5) {
          ratingTotal += val;
          ratingCount++;
        }
      });
    });
    const averageRating = ratingCount > 0 ? (ratingTotal / ratingCount).toFixed(2) : 0;

    res.json({
      totalStudents,
      totalFaculty,
      totalForms,
      totalResponses,
      totalCourses,
      averageRating,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL USERS =====
router.get("/users", protect(["admin"]), async (req, res) => {
  try {
    const { search, role } = req.query;
    let filter = {};
    if (role) filter.role = role;
    if (search) filter.name = { $regex: search, $options: "i" };
    const users = await User.find(filter).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== ADD USER =====
router.post("/add-user", protect(["admin"]), async (req, res) => {
  try {
    const { name, email, role, courseId } = req.body;

    if (!name || !email || !role)
      return res.status(400).json({ message: "Name, email and role are required" });

    // ✅ Block admin creation
    if (role === "admin")
      return res.status(403).json({ message: "Cannot create admin from this panel" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already exists" });

    // ✅ Default password 123456
    const hashed = await bcrypt.hash("123456", 10);
    const user = new User({ name, email, password: hashed, role });
    await user.save();

    // ✅ Assign course to faculty
    if (role === "faculty" && courseId) {
      await Course.findByIdAndUpdate(courseId, { faculty: user._id });
    }

    res.status(201).json({ message: "User created successfully. Default password: 123456" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== EDIT USER =====
router.put("/user/:id", protect(["admin"]), async (req, res) => {
  try {
    const { name, email, role } = req.body;

    // ✅ Block assigning admin role
    if (role === "admin")
      return res.status(403).json({ message: "Cannot assign admin role" });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "User updated successfully", user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== DELETE USER =====
router.delete("/user/:id", protect(["admin"]), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    // ✅ Block deleting admin
    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot delete admin account" });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL STUDENTS =====
router.get("/students", protect(["admin"]), async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password");
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL FACULTY =====
router.get("/faculty", protect(["admin"]), async (req, res) => {
  try {
    const faculty = await User.find({ role: "faculty" }).select("-password");
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== CREATE COURSE =====
router.post("/create-course", protect(["admin"]), async (req, res) => {
  try {
    const { courseName, faculty } = req.body;

    if (!courseName)
      return res.status(400).json({ message: "Course name is required" });

    const course = new Course({ courseName, faculty });
    await course.save();
    res.status(201).json({ message: "Course Created", course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL COURSES =====
router.get("/courses", protect(["admin"]), async (req, res) => {
  try {
    const courses = await Course.find().populate("faculty", "name email");
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== CREATE FORM =====
router.post("/create-form", protect(["admin"]), async (req, res) => {
  try {
    const { title, course, questions, assignedTo, deadline } = req.body;

    if (!title || !questions || questions.length === 0)
      return res.status(400).json({ message: "Title and at least one question are required" });

    const form = new Form({
      title,
      course,
      questions,
      assignedTo,
      createdBy: req.user.id,
      deadline: deadline || null,
      isActive: true,
    });

    await form.save();
    res.status(201).json({ message: "Form Created Successfully", form });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== EDIT FORM =====
router.put("/form/:id", protect(["admin"]), async (req, res) => {
  try {
    const { title, course, questions, assignedTo, deadline, isActive } = req.body;

    const form = await Form.findByIdAndUpdate(
      req.params.id,
      { title, course, questions, assignedTo, deadline, isActive },
      { new: true }
    );

    if (!form)
      return res.status(404).json({ message: "Form not found" });

    res.json({ message: "Form updated successfully", form });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL FORMS =====
router.get("/forms", protect(["admin"]), async (req, res) => {
  try {
    const forms = await Form.find()
      .populate({
        path: "course",
        populate: {
          path: "faculty",
          select: "name email",
        },
      })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name");
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== DELETE FORM + RESPONSES =====
router.delete("/form/:id", protect(["admin"]), async (req, res) => {
  try {
    await Form.findByIdAndDelete(req.params.id);
    await Response.deleteMany({ form: req.params.id });
    res.json({ message: "Form and related responses deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== GET ALL RESPONSES =====
router.get("/responses", protect(["admin"]), async (req, res) => {
  try {
    const responses = await Response.find()
      .populate("form", "title")
      .populate("student", "name email");
    res.json(responses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===== NOTIFICATIONS =====
router.get("/notifications", protect(["admin"]), async (req, res) => {
  try {
    const facultyList = await User.find({ role: "faculty" }).select("name email");
    const notifications = [];

    for (const faculty of facultyList) {
      const courses = await Course.find({ faculty: faculty._id });
      const courseIds = courses.map((c) => c._id);
      const forms = await Form.find({ course: { $in: courseIds } });
      const formIds = forms.map((f) => f._id);
      const responses = await Response.find({ form: { $in: formIds } }).lean();

      let ratingTotal = 0, ratingCount = 0;

      responses.forEach((r) => {
        r.answers.forEach((a) => {
          const val = parseFloat(a.answer);
          if (!isNaN(val) && val >= 1 && val <= 5) {
            ratingTotal += val;
            ratingCount++;
          }
        });
      });

      if (ratingCount > 0) {
        const avgRating = (ratingTotal / ratingCount).toFixed(2);
        if (parseFloat(avgRating) < 3) {
          notifications.push({
            facultyName: faculty.name,
            facultyEmail: faculty.email,
            avgRating,
            totalResponses: ratingCount,
            // ✅ Include course names
            courses: courses.map((c) => c.courseName),
            message: `⚠️ ${faculty.name} has a low average rating of ${avgRating}/5 — needs attention!`,
          });
        }
      }
    }

    res.json({ notifications, count: notifications.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
module.exports = router;