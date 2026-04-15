const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const Schema = mongoose.Schema;

const userSchema = new Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: [true, 'Username already exists. Please choose another one.']
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
});

userSchema.pre('save', async function() {
  // verifier que le username est unique avant de tenter de sauvegarder l'utilisateur
  // Remplace le plugin mongoose-unique-validator, qui ne marche plus sur mongoose v9.
  const existingUser = await mongoose.models.User.findOne({ username: this.username });
  if (existingUser) {
    const error = new Error('Username already exists');
    error.code = 11000;
    throw error;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model('User', userSchema);

module.exports = User;