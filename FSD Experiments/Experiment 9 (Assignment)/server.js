const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;

// 1. MongoDB se connect karein (apna URI yahan dalein)
const MONGO_URI = "mongodb://127.0.0.1:27017/studentsDB";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// 2. Student ka structure (Schema) aur Model banayein
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  course: { type: String, required: true },
  gender: { type: String, required: true }
});

const Student = mongoose.model("Student", studentSchema);

// 3. Single HTTP Method: GET on /students
app.get("/students", async (req, res) => {
  const { action, id, name, course, gender } = req.query;

  try {
    // READ: Sabhi students dekhein (default)
    if (!action || action === "list") {
      const students = await Student.find();
      return res.json({
        message: "All students fetched from MongoDB",
        data: students
      });
    }

    // CREATE / ADD: Naya student add karein
    if (action === "add") {
      if (!name || !course || !gender) {
        return res.status(400).json({
          error: "Please provide 'name', 'course', and 'gender'."
        });
      }

      const newStudent = await Student.create({ name, course, gender });
      return res.status(201).json({
        message: "Student added to MongoDB",
        data: newStudent
      });
    }

    // UPDATE: '_id' se student ki details badlein
    if (action === "update") {
      if (!id) {
        return res.status(400).json({ error: "Please provide 'id' to update." });
      }

      const updates = {};
      if (name) updates.name = name;
      if (course) updates.course = course;
      if (gender) updates.gender = gender;

      const updatedStudent = await Student.findByIdAndUpdate(id, updates, {
        new: true, // naya updated data return karega
        runValidators: true
      });

      if (!updatedStudent) {
        return res.status(404).json({ error: "Student not found" });
      }

      return res.json({
        message: "Student updated in MongoDB",
        data: updatedStudent
      });
    }

    // DELETE: '_id' se student hatayein
    if (action === "delete") {
      if (!id) {
        return res.status(400).json({ error: "Please provide 'id' to delete." });
      }

      const deletedStudent = await Student.findByIdAndDelete(id);

      if (!deletedStudent) {
        return res.status(404).json({ error: "Student not found" });
      }

      return res.json({
        message: "Student deleted from MongoDB",
        data: deletedStudent
      });
    }

    return res.status(400).json({
      error: "Invalid action. Use list, add, update, or delete."
    });
  } catch (err) {
    return res.status(500).json({
      error: "Operation failed",
      details: err.message
    });
  }
});

// 4. Server start karein
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
