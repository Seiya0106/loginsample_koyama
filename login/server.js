const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: 'simple-login-secret',
  resave: false,
  saveUninitialized: true,
}));

const USERS_FILE = path.join(__dirname, 'users.json');

// ユーザー登録
app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password are required.');
  }

  let users = [];
  if (fs.existsSync(USERS_FILE)) {
    users = JSON.parse(fs.readFileSync(USERS_FILE));
  }

  if (users.find(user => user.username === username)) {
    return res.status(400).send('Username already exists.');
  }

  users.push({ username, password });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users));
  res.redirect('/login.html');
});

// ログイン
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password are required.');
  }

  if (!fs.existsSync(USERS_FILE)) {
    return res.status(400).send('No users found. Please register first.');
  }

  const users = JSON.parse(fs.readFileSync(USERS_FILE));
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).send('Invalid credentials.');
  }

  req.session.user = user;
  res.redirect('/');
});

// ログアウト
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login.html');
  });
});

// 認証済みページ
app.get('/', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login.html');
  }

  res.send(`<h1>Welcome, ${req.session.user.username}!</h1><a href="/logout">Logout</a>`);
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});