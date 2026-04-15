const User = require('../models/User');
const path = require('path');

module.exports = (req, res) => {
  User.create(req.body)
    .then(() => {
      res.redirect('/users/register');
    })
    .catch((err) => {
      console.error(err);
      // Remplacement pour mongoose-unique-validator, qui ne marche plus sur mongoose v9.
      if (err.code === 11000) {
        const validationErrors = ['Username already exists. Please choose another one.'];
        req.flash('data', req.body);
        req.flash('validationErrors', validationErrors);
        return res.redirect('/users/register');
      } else {
        const validationErrors = Object.values(err.errors).map(e => e.message);
        req.flash('data', req.body);
        req.flash('validationErrors', validationErrors);
        return res.redirect('/users/register');
      }
      res.status(500).send('Error creating user');
    });
};
