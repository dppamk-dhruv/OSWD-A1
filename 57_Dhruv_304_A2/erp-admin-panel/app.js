const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const path = require('path');

const Admin = require('./models/Admin');
const Employee = require('./models/Employee');

const app = express();

mongoose.connect('mongodb://localhost:27017/erp-admin', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

app.use(session({
  secret: 'erp-secret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: 'mongodb://localhost:27017/erp-admin' })
}));

// Middleware
function isAuth(req, res, next) {
  if (req.session.admin) return next();
  res.redirect('/login');
}

// Routes

// Login
app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const admin = await Admin.findOne({ username: req.body.username });
  if (admin && bcrypt.compareSync(req.body.password, admin.password)) {
    req.session.admin = admin._id;
    res.redirect('/employees');
  } else {
    res.render('login', { error: 'Invalid credentials' });
  }
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

// Employees
app.get('/employees', isAuth, async (req, res) => {
  const employees = await Employee.find();
  res.render('employees/index', { employees });
});

app.get('/employees/new', isAuth, (req, res) => {
  res.render('employees/new');
});

app.post('/employees', isAuth, async (req, res) => {
  const { name, email, basic, hra, bonus } = req.body;

  const empid = 'EMP' + Date.now();
  const rawPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = bcrypt.hashSync(rawPassword, 10);
  const salary = Number(basic) + Number(hra) + Number(bonus);

  const newEmp = new Employee({
    empid,
    name,
    email,
    password: hashedPassword,
    basic,
    hra,
    bonus,
    salary
  });

  await newEmp.save();

  // Send email
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'youremail@example.com',  // 🔁 REPLACE
      pass: 'yourpassword'            // 🔁 REPLACE
    }
  });

  await transporter.sendMail({
    from: '"ERP Admin" <youremail@example.com>',
    to: email,
    subject: 'Your Employee Account',
    text: `Hi ${name},\n\nYour account has been created.\nEmployee ID: ${empid}\nPassword: ${rawPassword}\n\nRegards,\nERP Team`
  });

  res.redirect('/employees');
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
