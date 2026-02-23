# Google OAuth Setup Guide

This guide will help you set up Google OAuth authentication for the Daily Task Manager application.

## Prerequisites

- Google account
- Daily Task Manager application running locally or deployed

## Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top of the page
3. Click "New Project"
4. Enter a project name (e.g., "Daily Task Manager")
5. Click "Create"

## Step 2: Enable Google+ API

1. In the Google Cloud Console, go to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click on "Google+ API"
4. Click "Enable"

## Step 3: Create OAuth Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - Click "Configure Consent Screen"
   - Select "External" (unless you have a Google Workspace)
   - Click "Create"
   - Fill in the required fields:
     - App name: "Daily Task Manager"
     - User support email: Your email
     - Developer contact information: Your email
   - Click "Save and Continue"
   - Skip "Scopes" for now (click "Save and Continue")
   - Add test users if needed (your email)
   - Click "Save and Continue"
   - Review and click "Back to Dashboard"

4. Now create the OAuth client ID:
   - Click "Create Credentials" > "OAuth client ID" again
   - Application type: "Web application"
   - Name: "Daily Task Manager Web Client"
   - Authorized JavaScript origins:
     - `http://localhost:5000` (for local development)
     - Your production backend URL (e.g., `https://api.yourdomain.com`)
   - Authorized redirect URIs:
     - `http://localhost:5000/api/auth/google/callback` (for local development)
     - Your production callback URL (e.g., `https://api.yourdomain.com/api/auth/google/callback`)
   - Click "Create"

5. Copy your Client ID and Client Secret (you'll need these for the next step)

## Step 4: Configure Backend Environment Variables

1. Open `backend/.env` file
2. Update the following variables:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
SESSION_SECRET=your-random-session-secret-here

# Update these URLs for production
CLIENT_URL=http://localhost:8080
API_URL=http://localhost:5000
```

**Important Notes:**
- Replace `your-google-client-id` with the Client ID from Step 3
- Replace `your-google-client-secret` with the Client Secret from Step 3
- Generate a strong random string for `SESSION_SECRET` (you can use `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- Update `CLIENT_URL` and `API_URL` for production deployments

## Step 5: Restart the Backend Server

Stop and restart your backend server to apply the new environment variables:

```bash
cd backend
npm run dev
```

## Step 6: Test OAuth Login

1. Start your frontend application:
   ```bash
   cd frontend
   npm run dev
   ```

2. Navigate to the login page (`http://localhost:8080/login`)
3. Click the "Continue with Google" button
4. You should be redirected to Google's authentication page
5. Select your Google account and grant permissions
6. You should be redirected back to the application and logged in

## Troubleshooting

### Error: "redirect_uri_mismatch"

**Cause:** The redirect URI in your OAuth request doesn't match any of the authorized redirect URIs.

**Solution:**
1. Go to Google Cloud Console > APIs & Services > Credentials
2. Click on your OAuth 2.0 Client ID
3. Add the exact redirect URI from the error message to "Authorized redirect URIs"
4. Make sure it matches exactly (including http/https and trailing slashes)

### Error: "invalid_client"

**Cause:** The Client ID or Client Secret is incorrect.

**Solution:**
1. Double-check the values in your `.env` file
2. Make sure there are no extra spaces or quotes
3. Regenerate the Client Secret if needed from the Google Cloud Console

### Error: "access_denied"

**Cause:** User denied permission or the app is not approved.

**Solution:**
1. Make sure you've added yourself as a test user in the OAuth consent screen
2. Check if the OAuth consent screen is published (or in testing mode with test users added)

### Users Can't Log In (Production)

**Cause:** OAuth consent screen is in testing mode.

**Solution:**
1. Go to Google Cloud Console > APIs & Services > OAuth consent screen
2. Click "Publish App"
3. Complete the verification process (may require verification for production use)

## Production Deployment Checklist

- [ ] Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in production environment
- [ ] Add production URLs to authorized origins and redirect URIs in Google Cloud Console
- [ ] Update `CLIENT_URL` and `API_URL` in production environment variables
- [ ] Generate a strong, unique `SESSION_SECRET` for production
- [ ] Enable HTTPS for both frontend and backend in production
- [ ] Publish OAuth consent screen and complete verification if needed
- [ ] Test OAuth flow in production environment

## Security Best Practices

1. **Never commit `.env` file** - Keep your credentials secret
2. **Use different OAuth credentials** for development and production
3. **Enable HTTPS** in production (required by Google for OAuth)
4. **Restrict redirect URIs** to only your application's domains
5. **Regularly rotate** your Client Secret
6. **Monitor OAuth usage** in Google Cloud Console
7. **Review permissions** requested from users periodically

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [OAuth Consent Screen Setup](https://support.google.com/cloud/answer/10311615)

## Support

If you encounter issues not covered in this guide:
1. Check the browser console for error messages
2. Check the backend server logs
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed (`npm install`)

For more help, please refer to the main README.md file or create an issue in the repository.
