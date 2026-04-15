module.exports = (req, res) => {
  res.render('layouts/register', { errors: req.flash('validationErrors') || [], data: req.flash('data')[0] || {} });
};