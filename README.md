# Zoom Web Embed App

A premium, mobile-responsive Node.js application that embeds Zoom meetings and webinars directly into your webpage using the Zoom Meeting SDK.

## Features
- **Premium UI**: Glassmorphic design with dynamic background animations.
- **Responsive**: Fully optimized for mobile and desktop screens.
- **Easy Joining**: Simply paste a Zoom link (Meeting or Webinar) and join.
- **Secure**: Signature generation handled on the server.

## Setup Instructions

1. **Obtain Zoom SDK Credentials**:
   - Go to the [Zoom App Marketplace](https://marketplace.zoom.us/).
   - Click **Develop** -> **Build App**.
   - Select **Meeting SDK**.
   - Name your app and fill in the required details.
   - Go to **App Credentials** to find your **SDK Key** and **SDK Secret**.

2. **Configure Environment Variables**:
   - Open the `.env` file in the root directory.
   - Replace `YOUR_ZOOM_SDK_KEY` and `YOUR_ZOOM_SDK_SECRET` with your credentials.

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Run the Application**:
   ```bash
   node server.js
   ```
   The app will be available at `http://localhost:3000`.

## How to Use
1. Enter a valid Zoom Meeting or Webinar URL (e.g., `https://zoom.us/j/123456789?pwd=...`).
2. Enter your display name.
3. Click **Join Meeting**.
4. The Zoom interface will appear within the beautiful glassmorphic container.

## Technical Details
- **Backend**: Node.js + Express
- **Frontend**: Vanilla JS + CSS (Glassmorphism)
- **SDK**: Zoom Meeting SDK (Component View)
- **Signature**: Generated using HMAC-SHA256 for security.
