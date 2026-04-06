import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import "../styles/SubmitFeedback.css";
import { motion } from "framer-motion";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const SubmitFeedback = () => {
  const { formId } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState({});
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const res = await axios.get(`${API}/api/student/forms/${formId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setForm(res.data);
      } catch (error) {
        setMessage("❌ Form not found or not assigned to you.");
      } finally {
        setLoading(false);
      }
    };
    fetchForm();
  }, [formId, token]);

  const handleChange = (questionText, value) => {
    setResponses({ ...responses, [questionText]: value });
  };

  const handleSubmit = async () => {
    const unanswered = form.questions.filter((q) => !responses[q.questionText]);
    if (unanswered.length > 0)
      return alert("Please answer all questions before submitting.");

    const answers = Object.entries(responses).map(([question, answer]) => ({
      question, answer: String(answer),
    }));

    try {
      await axios.post(
        `${API}/api/student/submit-feedback`,
        { form: formId, answers, isAnonymous },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("✅ Feedback submitted successfully!");
      setTimeout(() => navigate("/student-dashboard"), 2000);
    } catch (error) {
      setMessage("❌ " + (error.response?.data?.message || "Error submitting feedback"));
    }
  };

  if (loading) return (
    <div className="dashboard-layout">
      <Sidebar role="student" />
      <main className="main-content">
        <div className="chart-placeholder">Loading form...</div>
      </main>
    </div>
  );

  if (!form) return (
    <div className="dashboard-layout">
      <Sidebar role="student" />
      <main className="main-content">
        <div className="chart-placeholder">{message}</div>
      </main>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <Sidebar role="student" />
      <main className="main-content">

        {/* ✅ Header with form title, course and faculty name */}
        <header className="topbar">
          <div>
            <p className="welcome-text">Feedback Form</p>
            <h1 className="welcome-name">{form.title}</h1>
          </div>
          <div style={{ textAlign: "right" }}>
            {form.course?.courseName && (
              <p style={{ color: "#60a5fa", fontSize: "15px", fontWeight: 600 }}>
                📚 {form.course.courseName}
              </p>
            )}
            {/* ✅ Show faculty name */}
            {form.course?.faculty?.name && (
              <p style={{ color: "#a78bfa", fontSize: "14px", marginTop: "4px" }}>
                👩‍🏫 Faculty: {form.course.faculty.name}
              </p>
            )}
            {form.deadline && (
              <p style={{ color: "#fbbf24", fontSize: "13px", marginTop: "4px" }}>
                📅 Deadline: {new Date(form.deadline).toLocaleDateString()}
              </p>
            )}
          </div>
        </header>

        {message && <div className="message-box">{message}</div>}

        <div className="feedback-container">
          {form.questions?.map((q, index) => (
            <motion.div key={index} className="feedback-card" whileHover={{ scale: 1.01 }}>
              <h3>{index + 1}. {q.questionText}</h3>

              {q.questionType === "text" && (
                <textarea placeholder="Write your answer here..."
                  onChange={(e) => handleChange(q.questionText, e.target.value)} />
              )}

              {q.questionType === "rating" && (
                <div className="rating-group">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button key={num}
                      onClick={() => handleChange(q.questionText, num)}
                      className={responses[q.questionText] === num ? "rating-btn active" : "rating-btn"}>
                      {num} ★
                    </button>
                  ))}
                </div>
              )}

              {q.questionType === "mcq" && q.options.map((opt, i) => (
                <label key={i} className="mcq-option">
                  <input type="radio" name={`question-${index}`} value={opt}
                    onChange={() => handleChange(q.questionText, opt)} />
                  {opt}
                </label>
              ))}
            </motion.div>
          ))}

          <label className="anonymous-toggle">
            <input type="checkbox" checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)} />
            🔒 Submit Anonymously
          </label>

          <button className="submit-feedback-btn" onClick={handleSubmit}>
            🚀 Submit Feedback
          </button>
        </div>
      </main>
    </div>
  );
};
export default SubmitFeedback;