require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

const createAdmin = async () => {
  await connectDB();
  const existing = await User.findOne({ email: "admin@gmail.com" });
  if (existing) { console.log("Admin already exists!"); process.exit(); }
  const hashed = await bcrypt.hash("admin123", 10);
  await User.create({ name: "Admin", email: "admin@gmail.com", password: hashed, role: "admin" });
  console.log("✅ Admin created! Email: admin@gmail.com | Password: admin123");
  process.exit();
};

createAdmin();