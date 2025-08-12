# Google Login Test Project - Development Guide

## Project Overview

This is a proof of concept project to test Google Sign-In integration. The project demonstrates the basic setup and configuration needed to implement Google authentication on a website.

## Project Structure

```
google_login/
├── index.html       # Main HTML file with Google Sign-In button and UI
├── server.js        # Express server for local testing
├── package.json     # Node.js dependencies and scripts
├── CLAUDE.md        # This file - development documentation
└── README.md        # Setup and usage instructions
```

## Key Components

### index.html

-   Contains the Google Sign-In button using Google's Identity Services library
-   Handles JWT token decoding to extract user information
-   Displays user profile data after successful login
-   Provides sign-out functionality

### server.js

-   Express server that dynamically injects the Google Client ID
-   Reads GOOGLE_CLIENT_ID from environment variables (.env file)
-   Validates that the CLIENT_ID is set before starting
-   Runs on port 3000 by default
-   Required because Google Sign-In needs to be served from a web server (not file://)

## Important Configuration

### Environment Variables

The Google Client ID is stored in a `.env` file for security and flexibility:

1. Copy `.env.example` to `.env`
2. Set `GOOGLE_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com`
3. The server will inject this ID into the HTML at runtime

## Security Considerations

-   Never commit the `.env` file to version control
-   The Client ID is injected server-side at runtime for better configuration management
-   Never expose Client Secret in frontend code
-   For production, implement server-side token validation

## Testing Workflow

1. Create `.env` file from `.env.example` and add your Google Client ID
2. Run `npm install` to install dependencies
3. Run `npm start` to start the server
4. Open http://localhost:3000 in your browser
5. Click the Google Sign-In button
6. Authorize the application
7. View the displayed user information

## Common Issues and Solutions

### CORS Errors

-   Ensure you're accessing via http://localhost:3000, not file://
-   Check that your authorized JavaScript origins include http://localhost:3000

### Sign-In Button Not Appearing

-   Verify the Client ID is correctly set
-   Check browser console for errors
-   Ensure Google's Identity Services library is loading

### Invalid Client Error

-   Verify the Client ID matches exactly what's in Google Cloud Console
-   Check that the OAuth consent screen is configured
-   Ensure the application is not in testing mode with restricted users

## Development Notes

-   The JWT token is decoded client-side for demonstration purposes
-   In production, always validate tokens server-side
-   The sign-out function clears local storage but doesn't revoke Google's session
