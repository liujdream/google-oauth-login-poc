require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

if (!GOOGLE_CLIENT_ID) {
    console.error('ERROR: GOOGLE_CLIENT_ID is not set in environment variables');
    console.log('Please create a .env file based on .env.example and add your Google Client ID');
    process.exit(1);
}

// Middleware to parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (except index.html)
app.use(express.static(path.join(__dirname), {
    index: false // Don't serve index.html automatically
}));

// OAuth redirect URL
const REDIRECT_URI = `http://localhost:${PORT}/auth/google/callback`;

// Generate OAuth authorization URL
app.get('/auth/google', (req, res) => {
    const state = crypto.randomBytes(32).toString('hex');
    
    // Store state in session or temporary storage (for production, use sessions)
    // For this demo, we'll pass it in the URL
    
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.append('client_id', GOOGLE_CLIENT_ID);
    authUrl.searchParams.append('redirect_uri', REDIRECT_URI);
    authUrl.searchParams.append('response_type', 'code');
    authUrl.searchParams.append('scope', 'profile email');
    authUrl.searchParams.append('state', state);
    authUrl.searchParams.append('access_type', 'offline');
    authUrl.searchParams.append('prompt', 'select_account');
    
    res.redirect(authUrl.toString());
});

// OAuth callback handler
app.get('/auth/google/callback', async (req, res) => {
    const { code, state } = req.query;
    
    if (!code) {
        return res.status(400).send('Authorization code not found');
    }
    
    try {
        // Exchange authorization code for tokens
        const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                code,
                client_id: GOOGLE_CLIENT_ID,
                client_secret: GOOGLE_CLIENT_SECRET || '',
                redirect_uri: REDIRECT_URI,
                grant_type: 'authorization_code',
            }),
        });
        
        const tokens = await tokenResponse.json();
        
        if (tokens.error) {
            console.error('Token exchange error:', tokens);
            return res.status(400).send('Failed to exchange authorization code');
        }
        
        // Get user info
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
            headers: {
                Authorization: `Bearer ${tokens.access_token}`,
            },
        });
        
        const userInfo = await userInfoResponse.json();
        
        // Render success page with user info
        const successHtml = `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Login Successful</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        margin: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    }
                    .container {
                        background: white;
                        padding: 2rem;
                        border-radius: 10px;
                        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        max-width: 400px;
                        width: 100%;
                        text-align: center;
                    }
                    .profile-img {
                        width: 100px;
                        height: 100px;
                        border-radius: 50%;
                        margin: 0 auto 1rem;
                        display: block;
                    }
                    h1 {
                        color: #333;
                        margin-bottom: 0.5rem;
                    }
                    .email {
                        color: #666;
                        margin-bottom: 1.5rem;
                    }
                    .info {
                        text-align: left;
                        background: #f5f5f5;
                        padding: 1rem;
                        border-radius: 5px;
                        margin-bottom: 1.5rem;
                    }
                    .info-item {
                        margin-bottom: 0.5rem;
                    }
                    .info-label {
                        font-weight: bold;
                        color: #555;
                    }
                    button {
                        background: #4285f4;
                        color: white;
                        border: none;
                        padding: 0.75rem 2rem;
                        font-size: 1rem;
                        border-radius: 5px;
                        cursor: pointer;
                        transition: background 0.3s;
                    }
                    button:hover {
                        background: #357ae8;
                    }
                    .home-link {
                        margin-top: 1rem;
                        display: inline-block;
                        color: #4285f4;
                        text-decoration: none;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <img src="${userInfo.picture}" alt="Profile" class="profile-img">
                    <h1>Welcome, ${userInfo.name}!</h1>
                    <p class="email">${userInfo.email}</p>
                    <div class="info">
                        <div class="info-item">
                            <span class="info-label">ID:</span> ${userInfo.id}
                        </div>
                        <div class="info-item">
                            <span class="info-label">Verified Email:</span> ${userInfo.verified_email ? 'Yes' : 'No'}
                        </div>
                        <div class="info-item">
                            <span class="info-label">Locale:</span> ${userInfo.locale || 'Not specified'}
                        </div>
                    </div>
                    <button onclick="window.location.href='/logout'">Sign Out</button>
                    <br>
                    <a href="/" class="home-link">Back to Home</a>
                </div>
            </body>
            </html>
        `;
        
        res.send(successHtml);
    } catch (error) {
        console.error('OAuth callback error:', error);
        res.status(500).send('Authentication failed');
    }
});

// Logout endpoint
app.get('/logout', (req, res) => {
    // In a real app, you would clear session/cookies here
    res.redirect('/');
});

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
    console.log(`Redirect URI: ${REDIRECT_URI}`);
    console.log(`Open http://localhost:${PORT} in your browser to test Google login`);
});