const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
  empid: String,
  date: String,
  reason: String,
  granted: Boolean
});

module.exports = mongoose.model('Leave', leaveSchema);
