# 🎓 DSP — Distractionless Study Platform

A MERN stack web app for distraction-free video learning with AI-powered study assistance.

## Features
- 🔍 **YouTube Search** — Search and browse educational videos
- 🎥 **Distraction-Free Player** — Clean video player without ads/suggestions
- 📝 **Resizable Smart Notepad** — Drag-to-resize notes panel with formatting toolbar, auto-save
- 🤖 **AI Study Assistant** — Powered by Claude (Anthropic) for summaries and explanations
- 📋 **Related Videos Sidebar** — Toggle related videos panel
- 💾 **Persistent Notes** — Notes saved per video in MongoDB

## Project Structure
```
dsp/
├── server/          # Express.js + MongoDB backend
│   ├── index.js
│   ├── routes/
│   │   ├── videos.js    # YouTube API proxy
│   │   ├── notes.js     # Notes CRUD
│   │   └── chat.js      # Anthropic AI chat
│   └── models/
│       └── Note.js
└── client/          # React frontend
    └── src/
        ├── pages/
        │   ├── HomePage.js    # Landing + search
        │   ├── SearchPage.js  # Results grid
        │   └── PlayerPage.js  # Main study view
        └── services/
            └── api.js
```

## Setup

### 1. Server Setup
```bash
cd server
npm install
cp .env.example .env
# Fill in your API keys in .env
node index.js
```

### 2. Client Setup
```bash
cd client
npm install
npm start
```

### 3. Environment Variables (server/.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dsp
YOUTUBE_API_KEY=your_youtube_data_v3_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

## Getting API Keys

### YouTube Data API v3
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create project → Enable "YouTube Data API v3"
3. Create API Key under Credentials

### Anthropic API
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an API key

### MongoDB
- Local: Install MongoDB Community Edition
- Cloud: Use [MongoDB Atlas](https://cloud.mongodb.com) (free tier available)

## Usage
1. Open http://localhost:3000
2. Search for any topic
3. Click a video to enter **Focus Mode**
4. Use the resizable notepad on the right to take notes
5. Ask the AI assistant in the bottom chat about the video
6. Toggle related videos with the "Related" button in navbar
