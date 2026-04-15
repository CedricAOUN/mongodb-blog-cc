const User = require('../models/User.js');
const bcrypt = require('bcrypt');

module.exports = async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });

  if (user) {
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      req.session.userId = user._id;
      res.redirect('/posts/list');
    } else {
      req.flash('validationErrors', ['Invalid username or password']);
      res.redirect('/users/login');
    }
  } else {
    req.flash('validationErrors', ['Invalid username or password']);
    res.redirect('/users/login');
  }
}