const validationMiddleware = (req, res, next) => {
  const { title, description } = req.body;
  if (!title || !description || req.files?.image == null) {
    req.flash('data', { title, description });
    req.flash('validationErrors', ['Title, description and image are required.']);
    return res.redirect('/posts/create');
  }
  next();
};

module.exports = validationMiddleware;