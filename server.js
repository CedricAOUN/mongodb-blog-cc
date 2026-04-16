const mongoose = require('mongoose');
const express = require('express');
const path = require('path');
const expressSession = require('express-session');
const flash = require('connect-flash');
const fileUpload = require('express-fileupload');
const BlogPost = require('./models/blogPost.js');
const User = require('./models/User.js');
const validationMiddleware = require('./middlewares/validateMiddleware.js');
const authMiddleware = require('./middlewares/authMiddleware.js');
const redirectIfAuthenticatedMiddleware = require('./middlewares/redirectIfAuthenticatedMiddleware.js');
const newUserController = require('./controllers/newUser.js');
const storeUserController = require('./controllers/storeUser.js');
const loginUserController = require('./controllers/loginUser.js');
const authUserController = require('./controllers/authUser.js');
const logoutController = require('./controllers/logout.js');
require('dotenv').config();

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.static(__dirname));
app.use(fileUpload());
app.use(expressSession({
  secret: process.env.SESSION_SECRET || 'default_secret',
}));
app.use(flash());


app.use(express.urlencoded({ extended: true }));
app.use(express.json());

global.loggedIn = null;
app.use((req, res, next) => {
  loggedIn = req.session.userId;
  next();
});


async function main() {
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost/my_blog_nemesis') // Plus besoin de useNewUrlParser: true, c'est le cas par défaut depuis Mongoose 6.x
  .then(() => {
    console.log('Connected to MongoDB');
  }).catch(err => console.error('Could not connect to MongoDB', err));
}
main();

// BLOG POSTS
app.get('/posts/create', authMiddleware, async (req, res) => {
  const persistendPostData = req.flash('data')[0] || {};
  const errors = req.flash('validationErrors') || [];
  res.render('layouts/create', { data: persistendPostData, errors });
});

app.post('/posts/store', validationMiddleware, async (req, res) => {
  const { title, description } = req.body;
  req.flash('data', req.body);

  const image = req.files.image.name;
  const imagePath = path.join(__dirname, 'public', 'uploads', image);
  try {
    await req.files.image.mv(imagePath);
  } catch (err) {
    req.flash('validationErrors', ['Error uploading image']);
    return res.redirect('/posts/create');
  }

  await BlogPost.create({ title, body: description, image, userId: req.session.userId }).then(post => {
    res.redirect('/posts/list');
  }).catch(err => {
    req.flash('validationErrors', ['Error creating post']);
    return res.redirect('/posts/create');
  });
});

app.get('/posts/list', authMiddleware, async (req, res) => {
  const posts = await BlogPost.find({}).populate('userId');
  res.render('layouts/list', { posts });
});

app.get('/posts/:id', async (req, res) => {
  const post = await BlogPost.findById(req.params.id).populate('userId');
  res.render('layouts/post', { post });
});

// USERS
app.get('/users/register', redirectIfAuthenticatedMiddleware, newUserController);
app.post('/users/register', storeUserController);

app.get('/users/login', redirectIfAuthenticatedMiddleware, loginUserController);
app.post('/users/login', authUserController);

app.get('/users/logout', authMiddleware, logoutController);

// 404
app.use((req, res) => {
  res.status(404).render('layouts/notfound');
});

app.listen(4000, () => {
  console.log('Server is listening on port 4000');
});