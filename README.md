# Chitkara University 2026 Qualifier - REST APIs

## Overview
Two REST APIs implementing mathematical operations and AI integration for Chitkara University Class of 2027 qualifier.

## Endpoints

### POST /bfhl
Performs operations based on the request key:
- `fibonacci`: Generate Fibonacci series
- `prime`: Filter prime numbers
- `lcm`: Calculate LCM
- `hcf`: Calculate HCF
- `AI`: Get AI-powered answer

### GET /health
Health check endpoint

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create a `.env` file:
```
PORT=3000
OFFICIAL_EMAIL=your.email@chitkara.edu.in
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Get Gemini API Key
1. Visit https://aistudio.google.com
2. Sign in with Google account
3. Click "Get API Key"
4. Create API key in project
5. Copy and paste into `.env`

### 4. Run Locally
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Deployment

### Vercel
1. Push code to GitHub
2. Login to Vercel → New Project
3. Import your repository
4. Add environment variables in Settings
5. Deploy

### Railway
1. New Project → Deploy from GitHub
2. Select repository
3. Add environment variables
4. Deploy

### Render
1. New Web Service → Select repository
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Add environment variables
5. Deploy

## Testing Examples

### Fibonacci
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci": 7}'
```

### Prime
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime": [2,4,7,9,11]}'
```

### LCM
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"lcm": [12,18,24]}'
```

### HCF
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"hcf": [24,36,60]}'
```

### AI
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI": "What is the capital city of Maharashtra?"}'
```

### Health Check
```bash
curl http://localhost:3000/health
```

## Features
- ✅ Strict API response structure
- ✅ Correct HTTP status codes
- ✅ Robust input validation
- ✅ Graceful error handling
- ✅ Security guardrails
- ✅ Production-ready code

## Tech Stack
- Node.js
- Express.js
- Google Gemini AI
- Axios
