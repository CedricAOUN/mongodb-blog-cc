const User = require('../models/User.js');

module.exports = (req, res, next) => {
  User.findById(req.session.userId).then((user) => {
    if (!user) {
      return res.redirect('/users/login');
    }
    next();
  }).catch((e) => next(e));
};