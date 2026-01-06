const shortid = require("shortid");
const URL = require("../models/url");

async function handleGenerateNewShortURL(req, res) {
    const body = req.body;

    // 1. Basic Validation
    if (!body.url) return res.status(400).json({ error: "URL is required" });

    // 2. Generate a unique short ID
    const shortID = shortid();

    try {
        // 3. Create the entry in MongoDB
        // Note: createdBy comes from your auth middleware
        await URL.create({
            shortId: shortID,
            redirectURL: body.url,
            visitHistory: [],
            createdBy: req.user._id,
        });

        // 4. Fetch the updated list of URLs for THIS user 
        // This ensures the table updates immediately after the redirect
        const allUrls = await URL.find({ createdBy: req.user._id });

        // 5. Render the home page
        // 'id' triggers the Success Box in home.ejs
        // 'urls' populates the analytics table
        return res.render("home", {
            id: shortID,
            urls: allUrls,
        });

    } catch (error) {
        console.error("Error generating short URL:", error);
        return res.status(500).render("home", {
            error: "Internal Server Error. Please try again.",
        });
    }
}

async function handleGetAnalytics(req, res) {
    const shortId = req.params.shortId;
    const result = await URL.findOne({ shortId });

    return res.json({
        totalClicks: result.visitHistory.length,
        analytics: result.visitHistory,
    });
}

module.exports = {
    handleGenerateNewShortURL,
    handleGetAnalytics,
};