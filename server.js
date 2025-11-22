import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

// Use built-in fetch (Node.js 18+) or import node-fetch for older versions
// If you get fetch errors, uncomment the line below and install node-fetch
// import fetch from "node-fetch";

const app = express();
app.use(express.json());
app.use(cors());

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";

const QUERY = `
  query getUserContestData($username: String!) {
    userContestRanking(username: $username) {
      rating
      globalRanking
      totalParticipants
    }
  }
`;

app.get("/api/rating/:username", async (req, res) => {
  const username = req.params.username;

  try {
    const response = await fetch(LEETCODE_GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-csrftoken": process.env.CSRFTOKEN || "",
        "Cookie": `LEETCODE_SESSION=${process.env.LEETCODE_SESSION || ""}; csrftoken=${process.env.CSRFTOKEN || ""}`,
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Referer": "https://leetcode.com",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: { username },
      }),
    });

    const data = await response.json();

    if (!data.data?.userContestRanking) {
      return res.json({ username, rating: 0 });
    }

    res.json({
      username,
      rating: Math.round(data.data.userContestRanking.rating),
      contest: data.data.userContestRanking,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed", details: err.message });
  }
});

// Endpoint to get ratings for multiple users (for frontend)
app.post("/api/leetcode-ratings", async (req, res) => {
  const { usernames } = req.body;

  if (!usernames || !Array.isArray(usernames)) {
    return res.status(400).json({ error: "usernames array is required" });
  }

  try {
    // Fetch ratings for all users in parallel
    const ratingPromises = usernames.map(async (username) => {
      try {
        const response = await fetch(LEETCODE_GRAPHQL_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-csrftoken": process.env.CSRFTOKEN || "",
            "Cookie": `LEETCODE_SESSION=${process.env.LEETCODE_SESSION || ""}; csrftoken=${process.env.CSRFTOKEN || ""}`,
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": "https://leetcode.com",
          },
          body: JSON.stringify({
            query: QUERY,
            variables: { username },
          }),
        });

        const data = await response.json();

        if (!data.data?.userContestRanking) {
          return { username, rating: 0 };
        }

        return {
          username,
          rating: Math.round(data.data.userContestRanking.rating),
        };
      } catch (error) {
        console.error(`Error fetching rating for ${username}:`, error.message);
        return { username, rating: 0, error: error.message };
      }
    });

    const results = await Promise.all(ratingPromises);
    res.json({ ratings: results });
  } catch (error) {
    console.error("Error fetching ratings:", error);
    res.status(500).json({
      error: "Failed to fetch LeetCode ratings",
      message: error.message,
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 API running on port ${PORT}`));
