const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  empid: String,
  name: String,
  email: String,
  password: String,
  basic: Number,
  hra: Number,
  bonus: Number,
  salary: Number
});

module.exports = mongoose.model('Employee', employeeSchema);
