# Google Login Test - Proof of Concept

A simple proof of concept project to test Google Sign-In integration for websites using Google Identity Services.

## Prerequisites
- Node.js (v14 or higher)
- A Google Cloud account
- A Google Cloud project with OAuth 2.0 credentials

## Google Cloud Console Setup

### Step 1: Create a Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter a project name (e.g., "Google Login Test")
4. Click "Create"

### Step 2: Enable Google Identity APIs
1. In your project, go to "APIs & Services" → "Library"
2. Search for "Google Identity Toolkit API"
3. Click on it and press "Enable"

### Step 3: Configure OAuth Consent Screen
1. Go to "APIs & Services" → "OAuth consent screen"
2. Choose "External" user type (for testing)
3. Fill in required fields:
   - App name: "Google Login Test"
   - User support email: Your email
   - Developer contact: Your email
4. Add scopes (optional, the default scopes are sufficient)
5. Add test users if in testing mode
6. Save and continue

### Step 4: Create OAuth 2.0 Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: "Web application"
4. Name: "Google Login Test Web Client"
5. Add Authorized JavaScript origins:
   - `http://localhost:3000`
   - `http://localhost`
6. Add Authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback`
7. Click "Create"
8. **Copy your Client ID and Client Secret**
   - Client ID looks like: `123456789-abcdefg.apps.googleusercontent.com`
   - Client Secret looks like: `GOCSPX-xxxxxxxxxxxxx`

## Local Project Setup

### Step 1: Clone/Download the Project
```bash
cd google_login
```

### Step 2: Configure Environment Variables
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Edit `.env` and add your Google OAuth credentials:
   ```
   GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxx
   ```

### Step 3: Install Dependencies
```bash
npm install
```

### Step 4: Run the Application
```bash
npm start
```

### Step 5: Test the Integration
1. Open http://localhost:3000 in your browser
2. Click "Sign in with Google" button
3. You'll be redirected to Google's sign-in page
4. Select your Google account or sign in
5. Authorize the application (grant permissions)
6. You'll be redirected back to see your profile information

## Features
- OAuth 2.0 redirect flow (no popups)
- Secure server-side token exchange
- Display user profile information with avatar
- Sign-out functionality
- Clean, responsive UI
- Account selection on each sign-in

## Troubleshooting

### "Invalid Client" Error
- Verify your Client ID is correctly copied
- Ensure http://localhost:3000 is in authorized origins
- Wait a few minutes after creating credentials (propagation delay)

### Sign-In Button Not Showing
- Check browser console for JavaScript errors
- Verify Google Identity Services library is loading
- Ensure Client ID is properly set

### CORS/Network Errors
- Make sure you're accessing via http://localhost:3000 (not file://)
- Check that the server is running (`npm start`)

## Security Notes
- This is a proof of concept - not for production use
- Client ID is stored in environment variables and injected server-side
- Never commit `.env` file to version control
- Never expose Client Secret in frontend code
- For production, implement server-side token validation
- Use HTTPS in production environments

## What's Included
- `index.html` - Main application with Google Sign-In
- `server.js` - Express server that injects CLIENT_ID from environment variables
- `package.json` - Node.js dependencies
- `.env.example` - Template for environment variables
- `.gitignore` - Git ignore file (excludes .env and node_modules)
- `CLAUDE.md` - Development documentation
- `README.md` - This file

## Next Steps for Production
1. Implement server-side token validation
2. Add proper error handling
3. Implement user session management
4. Store user data securely
5. Add logout that revokes tokens
6. Use HTTPS
7. Add rate limiting and security headers

## Resources
- [Google Identity Services Documentation](https://developers.google.com/identity/gsi/web)
- [Google Sign-In Web Guide](https://developers.google.com/identity/sign-in/web/sign-in)
- [OAuth 2.0 for Web Applications](https://developers.google.com/identity/protocols/oauth2/web-server)