import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/FormBuilder.css";
import { motion } from "framer-motion";
import { PlusCircle, Trash2 } from "lucide-react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const FormBuilder = () => {
  const [formTitle, setFormTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, studentsRes] = await Promise.all([
          axios.get(`${API}/api/admin/courses`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${API}/api/admin/students`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setCourses(coursesRes.data);
        setStudents(studentsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [token]);

  const addQuestion = () => {
    setQuestions([...questions, { questionText: "", questionType: "text", options: [] }]);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const deleteQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const addOption = (index) => {
    const updated = [...questions];
    updated[index].options.push("");
    setQuestions(updated);
  };

  const updateOption = (qIndex, optIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = value;
    setQuestions(updated);
  };

  const toggleStudent = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const selectAllStudents = () => {
    if (selectedStudents.length === students.length) setSelectedStudents([]);
    else setSelectedStudents(students.map((s) => s._id));
  };

  const handleSubmit = async () => {
    if (!formTitle) return alert("Enter form title!");
    if (questions.length === 0) return alert("Add at least one question!");
    try {
      await axios.post(
        `${API}/api/admin/create-form`,
        { title: formTitle, course: selectedCourse, questions, assignedTo: selectedStudents, deadline },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("✅ Form created and assigned successfully!");
      setFormTitle(""); setQuestions([]); setSelectedStudents([]);
      setSelectedCourse(""); setDeadline("");
    } catch (error) {
      setMessage("❌ " + (error.response?.data?.message || "Error creating form"));
    }
  };

  return (
    <div className="dashboard-layout admin-dashboard">
      <Sidebar role="admin" />
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">Admin Panel</p>
            <h1 className="welcome-name">Create Feedback Form 📝</h1>
          </div>
        </header>

        {message && <div className="message-box">{message}</div>}

        <div className="form-builder-container">
          {/* Form Title */}
          <input type="text" placeholder="Enter Form Title" value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)} className="form-title-input" />

          {/* Course Selection */}
          <div className="form-section">
            <label>📚 Select Course</label>
            <select value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)} className="question-select">
              <option value="">-- Select Course --</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>{c.courseName}</option>
              ))}
            </select>
          </div>

          {/* Deadline */}
          <div className="form-section">
            <label>📅 Set Deadline (optional)</label>
            <input type="datetime-local" value={deadline}
              onChange={(e) => setDeadline(e.target.value)} className="question-input" />
          </div>

          {/* Assign Students */}
          <div className="form-section">
            <label>👨‍🎓 Assign to Students</label>
            <button className="add-option-btn" style={{ marginBottom: "10px" }}
              onClick={selectAllStudents}>
              {selectedStudents.length === students.length ? "Deselect All" : "Select All"}
            </button>
            <div className="students-list">
              {students.map((s) => (
                <label key={s._id} className="student-checkbox">
                  <input type="checkbox" checked={selectedStudents.includes(s._id)}
                    onChange={() => toggleStudent(s._id)} />
                  {s.name} ({s.email})
                </label>
              ))}
            </div>
          </div>

          {/* Add Questions */}
          <button className="add-question-btn" onClick={addQuestion}>
            <PlusCircle size={18} /> Add Question
          </button>

          {questions.map((q, index) => (
            <motion.div key={index} className="question-card" whileHover={{ scale: 1.01 }}>
              <div className="question-header">
                <h4>Question {index + 1}</h4>
                <Trash2 size={18} className="delete-icon" onClick={() => deleteQuestion(index)} />
              </div>
              <input type="text" placeholder="Enter Question" value={q.questionText}
                onChange={(e) => updateQuestion(index, "questionText", e.target.value)}
                className="question-input" />
              <select value={q.questionType}
                onChange={(e) => updateQuestion(index, "questionType", e.target.value)}
                className="question-select">
                <option value="text">📝 Text Answer</option>
                <option value="rating">⭐ Rating (1-5)</option>
                <option value="mcq">🔘 Multiple Choice</option>
              </select>
              {q.questionType === "mcq" && (
                <div className="options-container">
                  {q.options.map((opt, optIndex) => (
                    <input key={optIndex} type="text" placeholder={`Option ${optIndex + 1}`}
                      value={opt} onChange={(e) => updateOption(index, optIndex, e.target.value)}
                      className="option-input" />
                  ))}
                  <button className="add-option-btn" onClick={() => addOption(index)}>
                    + Add Option
                  </button>
                </div>
              )}
            </motion.div>
          ))}

          {questions.length > 0 && (
            <button className="submit-form-btn" onClick={handleSubmit}>
              🚀 Create & Assign Form
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

export default FormBuilder;