const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  userName: String,
  userPassword: String,
  userFirstName: String,
  userLastName: String,
  role: String,
  userPermissions: [String],
  deleted: Boolean,
  createdAt: Date,
  updatedAt: Date,
  branches: [String]
})

module.exports = mongoose.model('User', userSchema, 'users') // <--- nota el tercer argumento: 'users'
