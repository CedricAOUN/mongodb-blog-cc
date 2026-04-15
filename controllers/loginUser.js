module.exports = (req, res) => {
  const errors = req.flash('validationErrors') || [];
  res.render('layouts/login', { data: req.flash('data')[0] || {}, errors });
};