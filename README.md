# LeetCode Leaderboard Backend

Backend API server for fetching LeetCode ratings to avoid CORS issues.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm run dev
```

The server will run on `http://localhost:3001` by default.

## API Endpoints

### GET `/api/leetcode-rating/:username`
Get rating for a single user.

**Example:**
```bash
GET http://localhost:3001/api/leetcode-rating/johndoe
```

**Response:**
```json
{
  "username": "johndoe",
  "rating": 1850,
  "profile": { ... },
  "contestRanking": { ... }
}
```

### POST `/api/leetcode-ratings`
Get ratings for multiple users at once.

**Request Body:**
```json
{
  "usernames": ["johndoe", "janesmith", "bobjohnson"]
}
```

**Response:**
```json
{
  "ratings": [
    { "username": "johndoe", "rating": 1850 },
    { "username": "janesmith", "rating": 2100 },
    { "username": "bobjohnson", "rating": 0 }
  ]
}
```

### GET `/api/health`
Health check endpoint.

## Environment Variables

- `PORT` - Server port (default: 3001)

## CORS

The server is configured to allow requests from `http://localhost:5173` (Vite default port). To change this, update the `origin` in `server.js`.

