require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;

if (!GOOGLE_CLIENT_ID) {
    console.error('ERROR: GOOGLE_CLIENT_ID is not set in environment variables');
    console.log('Please create a .env file based on .env.example and add your Google Client ID');
    process.exit(1);
}

// Serve static files (except index.html)
app.use(express.static(path.join(__dirname), {
    index: false // Don't serve index.html automatically
}));

// Serve index.html with CLIENT_ID injected
app.get('/', (req, res) => {
    fs.readFile(path.join(__dirname, 'index.html'), 'utf8', (err, html) => {
        if (err) {
            return res.status(500).send('Error loading page');
        }
        
        // Replace placeholder with actual CLIENT_ID
        const modifiedHtml = html.replace(/YOUR_CLIENT_ID\.apps\.googleusercontent\.com/g, GOOGLE_CLIENT_ID);
        
        res.send(modifiedHtml);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Using Google Client ID: ${GOOGLE_CLIENT_ID.substring(0, 10)}...`);
    console.log(`Open http://localhost:${PORT} in your browser to test Google login`);
});