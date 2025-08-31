
const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// DB setup
const db = new sqlite3.Database('./eld.db');
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, company TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS logs (id INTEGER PRIMARY KEY, user_id INTEGER, status TEXT, timestamp DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(user_id) REFERENCES users(id))");
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Routes
app.get('/', (req, res) => {
  res.render('index', { company: 'S.M Transport' });
});

app.get('/signup', (req, res) => {
  res.render('signup');
});

app.post('/signup', (req, res) => {
  const { username, password } = req.body;
  db.run("INSERT INTO users (username, password, company) VALUES (?, ?, ?)", [username, password, 'S.M Transport'], function(err) {
    if (err) return res.send("Error: " + err.message);
    res.redirect('/login');
  });
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, row) => {
    if (row) {
      res.redirect('/dashboard?user=' + row.id);
    } else {
      res.send("Invalid login.");
    }
  });
});

app.get('/dashboard', (req, res) => {
  const user_id = req.query.user;
  db.all("SELECT * FROM logs WHERE user_id = ?", [user_id], (err, rows) => {
    res.render('dashboard', { logs: rows, company: 'S.M Transport', user_id });
  });
});

app.post('/status', (req, res) => {
  const { user_id, status } = req.body;
  db.run("INSERT INTO logs (user_id, status) VALUES (?, ?)", [user_id, status], function(err) {
    if (err) return res.send("Error: " + err.message);
    res.redirect('/dashboard?user=' + user_id);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
