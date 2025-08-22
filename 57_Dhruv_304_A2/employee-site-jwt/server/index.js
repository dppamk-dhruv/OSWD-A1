require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const Employee = require('./models/Employee');
const Leave = require('./models/Leave');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const JWT_SECRET = process.env.JWT_SECRET || 'mysecretkey';

mongoose.connect('mongodb://localhost:27017/erp-employee');

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).send("Unauthorized");

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.empid = decoded.empid;
    next();
  } catch {
    return res.status(401).send("Invalid token");
  }
}

// Login
app.post('/api/login', async (req, res) => {
  const { empid, password } = req.body;
  const user = await Employee.findOne({ empid });
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ empid: user.empid }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Profile
app.get('/api/profile', auth, async (req, res) => {
  const emp = await Employee.findOne({ empid: req.empid });
  res.json(emp);
});

// Leaves - Add
app.post('/api/leave', auth, async (req, res) => {
  const { date, reason } = req.body;
  const leave = new Leave({
    empid: req.empid,
    date,
    reason,
    granted: false
  });
  await leave.save();
  res.json({ message: 'Leave request submitted' });
});

// Leaves - List
app.get('/api/leave', auth, async (req, res) => {
  const leaves = await Leave.find({ empid: req.empid });
  res.json(leaves);
});

app.listen(3000, () => console.log('Server started on http://localhost:3000'));
