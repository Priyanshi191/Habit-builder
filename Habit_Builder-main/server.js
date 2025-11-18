const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());

// 👉 Serve the frontend folder (all HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'peer_push')));

// Utility: Load users safely
function loadUsers() {
  const filePath = path.join(__dirname, 'users.json');
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

// Utility: Save users safely
function saveUsers(users) {
  const filePath = path.join(__dirname, 'users.json');
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

// 👉 SIGNUP API
app.post('/signup', (req, res) => {
  const { username, email, password } = req.body;

  let users = loadUsers();
  const existing = users.find(u => u.username === username);

  if (existing) {
    return res.status(400).json({ message: 'Username already exists' });
  }

  users.push({ username, email, password });
  saveUsers(users);

  res.json({ message: 'Signup successful' });
});

// 👉 SIGNIN API
app.post('/signin', (req, res) => {
  const { username, password } = req.body;

  let users = loadUsers();
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({ message: 'Signin successful' });
});

// 👉 FIX: Home route (Landing page)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'peer_push', 'landing', 'landing.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
