const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use('/downloads', express.static(path.join(__dirname, 'downloads')));

// Multer config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// Routes
app.get('/', (req, res) => {
    res.render('form', { errors: [], old: {} });
});

app.post(
    '/',
    upload.fields([
        { name: 'profilePic', maxCount: 1 },
        { name: 'otherPics', maxCount: 5 }
    ]),
    [
        body('username').notEmpty().withMessage('Username is required'),
        body('email').isEmail().withMessage('Valid email required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.password) throw new Error('Passwords must match');
            return true;
        }),
        body('gender').notEmpty().withMessage('Gender is required'),
        body('hobbies').isArray().withMessage('Select at least one hobby')
    ],
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('form', {
                errors: errors.array(),
                old: req.body
            });
        }

        const data = {
            username: req.body.username,
            email: req.body.email,
            gender: req.body.gender,
            hobbies: req.body.hobbies,
            profilePic: req.files['profilePic']?.[0].filename,
            otherPics: req.files['otherPics']?.map(f => f.filename)
        };

        // Create HTML table as a file
        const htmlContent = `
            <html>
            <head><title>User Info</title></head>
            <body>
            <h2>User Data</h2>
            <table border="1" cellpadding="10">
                <tr><th>Username</th><td>${data.username}</td></tr>
                <tr><th>Email</th><td>${data.email}</td></tr>
                <tr><th>Gender</th><td>${data.gender}</td></tr>
                <tr><th>Hobbies</th><td>${data.hobbies.join(', ')}</td></tr>
                <tr><th>Profile Pic</th><td><img src="/uploads/${data.profilePic}" width="100"/></td></tr>
                <tr><th>Other Pics</th><td>
                    ${data.otherPics.map(pic => `<img src="/uploads/${pic}" width="100"/>`).join(' ')}
                </td></tr>
            </table>
            </body>
            </html>
        `;

        const filePath = path.join(__dirname, 'downloads', `${data.username}-data.html`);
        fs.writeFileSync(filePath, htmlContent);

        res.render('success', { data, downloadPath: `/downloads/${data.username}-data.html` });
    }
);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
