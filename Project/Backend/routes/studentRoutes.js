const express = require('express');
const router = express.Router();
const Student = require('../models/student');

// GET all students (latest first)
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching students', error: err.message });
  }
});

// POST create a new student with 6 subjects
router.post('/', async (req, res) => {
  try {
    const { name, rollNo, subjects } = req.body;

    if (!name || !rollNo || !Array.isArray(subjects) || subjects.length !== 6) {
      return res.status(400).json({
        message: 'Name, Roll No, and exactly 6 subjects with attendance are required.',
      });
    }

    const student = new Student({ name, rollNo, subjects });
    const savedStudent = await student.save();
    res.status(201).json(savedStudent);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A student with this Roll No already exists.' });
    }
    res.status(400).json({ message: err.message });
  }
});

// PUT update student (full details / attendance)
router.put('/:id', async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(updatedStudent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a student card
router.delete('/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;