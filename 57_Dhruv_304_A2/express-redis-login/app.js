const express = require('express');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const { createClient } = require('redis');
const path = require('path');

const app = express();
const PORT = 3000;

// Redis client
let redisClient = createClient({ legacyMode: true });
redisClient.connect().catch(console.error);

// Session config
const redisStore = new RedisStore({ client: redisClient });

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

app.use(
    session({
        store: redisStore,
        secret: 'my-redis-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            maxAge: 60 * 60 * 1000, // 1 hour
        }
    })
);

// Hardcoded user (for demo)
const USER = {
    username: 'admin',
    password: 'secret'
};

// Routes
app.get('/login', (req, res) => {
    res.render('login', { error: null });
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === USER.username && password === USER.password) {
        req.session.user = username;
        return res.redirect('/dashboard');
    }
    res.render('login', { error: 'Invalid credentials' });
});

app.get('/dashboard', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.render('dashboard', { username: req.session.user });
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
