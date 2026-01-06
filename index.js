const express = require('express');
const { connectToMongoDB } = require('./connection');
const path = require('path');
const urlRoute = require('./routes/url');
const URL = require('./models/url');
const staticRoute = require('./routes/staticRouter');
const userRoute = require('./routes/user');
const cookieParser = require('cookie-parser');
const { restrictToLoggedinUserOnly, checkAuth } = require('./middlewares/auth');

const app = express();

// Connect to MongoDB
connectToMongoDB('mongodb://localhost:27017/shorten-url')
    .then(() => console.log('MongoDB connected successfully!'));

// Setting up ejs view template engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// --- NEW API ROUTE FOR LIVE UPDATES ---
// This route returns the URL data as JSON instead of HTML
app.get('/api/urls', checkAuth, async (req, res) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    // Fetch only the URLs belonging to the logged-in user
    const allUrls = await URL.find({ createdBy: req.user._id });
    return res.json(allUrls);
});
// ---------------------------------------

// Routes
app.use('/', checkAuth, staticRoute);
app.use('/url', restrictToLoggedinUserOnly, urlRoute);
app.use('/user', userRoute);

// Redirect + visit tracking
app.get('/url/:shortId', async (req, res) => {
    const shortId = req.params.shortId;

    const entry = await URL.findOneAndUpdate(
        { shortId },
        {
            $push: {
                visitHistory: { timestamp: Date.now() }
            }
        },
        { new: true }
    );

    if (!entry) {
        return res.status(404).send('Short URL not found');
    }

    res.redirect(entry.redirectURL);
});

app.listen(8080, () => console.log('Server started on port 8080'));