const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const path = require('path');

const app = express();
const PORT = 3000;

// Hardcoded user (for demo purposes)
const USER = {
    username: 'admin',
    password: 'secret'
};

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(
    session({
        store: new FileStore({ path: './sessions' }),
        secret: 'your-secret-key',
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 60 * 60 * 1000 } // 1 hour
    })
);

// GET /login
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// POST /login
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === USER.username && password === USER.password) {
        req.session.user = username;
        return res.redirect('/dashboard');
    }
    res.render('login', { error: 'Invalid credentials' });
});

// GET /dashboard
app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('dashboard', { username: req.session.user });
});

// GET /logout
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
