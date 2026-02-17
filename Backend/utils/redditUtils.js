import snoowrap from "snoowrap";
import dotenv from "dotenv";
import readline from "readline";
import axios from "axios";
dotenv.config();

// Function to generate reddit access token
async function getRedditAccessToken() {
  const auth = Buffer.from(
    `${process.env.REDDIT_CLIENT_ID}:${process.env.REDDIT_CLIENT_SECRET}`
  ).toString("base64");
  const response = await fetch(`${process.env.REDDIT_TOKEN_URL}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "password",
      username: process.env.REDDIT_USERNAME,
      password: process.env.REDDIT_PASSWORD,
    }),
  });
  const data = await response.json();
  if (!data.access_token) {
    console.error("Reddit API Error:", data);
    throw new Error("Failed to obtain access token");
  }
  return data.access_token;
}

export async function getRedditClient() {
  const token = await getRedditAccessToken();
  return new snoowrap({
    userAgent: process.env.REDDIT_USER_AGENT,
    clientId: process.env.REDDIT_CLIENT_ID,
    clientSecret: process.env.REDDIT_CLIENT_SECRET,
    accessToken: token,
  });
}

// Function to fetch relevant subreddits for a topic
export async function findRelevantSubreddits(topic) {
  try {
    const response = await axios.get(
      `${process.env.REDDIT_SUBREDDIT_SEARCH_URL}${encodeURIComponent(
        topic
      )}&type=sr`
    );
    const subreddits = response.data.data.children.map(
      (sub) => sub.data.display_name
    );
    console.log(`Found relevant subreddits for "${topic}":`, subreddits);
    return subreddits;
  } catch (error) {
    console.error(
      "Failed to fetch relevant subreddits:",
      error.response?.data || error.message
    );
    return [];
  }
}

// Function to fetch subreddit post requirements
export async function getSubredditPostRequirements(subreddit) {
  try {
    const reddit = await getRedditClient();
    const response = await axios.get(
      ` ${process.env.REDDIT_POST_REQUIREMENTS_URL}/${subreddit}/post_requirements`,
      {
        headers: {
          Authorization: `Bearer ${reddit.accessToken}`,
          "User-Agent": process.env.REDDIT_USER_AGENT,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error(
      `Failed to fetch post requirements for r/${subreddit}:`,
      error.response?.data || error.message
    );
    return null;
  }
}

// Function to get available flair for the reddit post
export async function getAvailableFlair(subreddit) {
  try {
    const reddit = await getRedditClient();
    const flairs = await reddit.getSubreddit(subreddit).getLinkFlairTemplates();
    return flairs;
  } catch (error) {
    console.error("Failed to fetch available flairs:", error.message);
    return null;
  }
}

// Function to create a delay (2-3 minutes)
export const sleep = (min = 120000, max = 180000) => {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, delay));
};

// Function to ask for manual approval before commenting
export const askForApproval = (type, title, content = "", extraInfo = "") => {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    console.log("\n--------------------------------------");

    if (type === "subreddit") {
      console.log(`Post Title: ${title}`);
      console.log(`Post Content: ${content}`);
      console.log(`Post Subreddit: ${extraInfo}`);
    } else if (type === "comment") {
      console.log(`Post Title: ${title}`);
      console.log(`Post Content: ${content}`);
      console.log(`Post Comment: ${extraInfo}`);
    } else if (type === "tweet") {
      console.log(`Tweet:\n${title}`);
    }

    console.log("--------------------------------------\n");

    rl.question(`Approve this ${type}? (Y/N): `, (answer) => {
      const response = answer.trim().toUpperCase();
      rl.close();
      if (response === "Y") resolve(true);
      else if (response === "N") resolve(false);
      else {
        console.log("Invalid input. Exiting process...");
        process.exit(0);
      }
    });
  });
};

// Fetch recent comments from a post
export const fetchRecentComments = async (postId) => {
  try {
    const reddit = await getRedditClient();
    const post = await reddit.getSubmission(postId);
    const comments = await post.comments;

    return comments.slice(0, 5).map((comment) => comment.body); // Get up to 5 recent comments
  } catch (error) {
    console.error("Reddit API Error (Fetching Comments):", error.message);
    return [];
  }
};

// Fetch most recent posts (max 2 hours old) from subreddit or globally
export const fetchRecentPosts = async (subreddit, topic) => {
  try {
    const reddit = await getRedditClient();
    if (subreddit) {
      console.log(
        `Searching for recent posts in r/${subreddit} related to: ${topic}`
      );

      const posts = await reddit.getSubreddit(subreddit).search({
        query: topic,
        sort: "relevance",
        time: "day",
        limit: 10,
      });

      const recentPosts = posts.filter((post) => {
        const postAgeInHours = (Date.now() / 1000 - post.created_utc) / 3600;
        return postAgeInHours <= 2;
      });

      console.log(
        `Found ${recentPosts.length} recent posts in r/${subreddit}.`
      );
      return recentPosts.slice(0, 5);
    } else {
      console.log(`Searching globally for recent posts related to: ${topic}`);
      const posts = await reddit.search({
        query: topic,
        sort: "new",
        time: "hour",
        limit: 10,
      });

      const recentPosts = posts.filter((post) => {
        const postAgeInHours = (Date.now() / 1000 - post.created_utc) / 3600;
        return postAgeInHours <= 2;
      });

      console.log(`Found ${recentPosts.length} recent global posts.`);
      return recentPosts.slice(0, 5);
    }
  } catch (error) {
    console.error("Reddit API Error (Fetching Posts):", error.message);
    throw new Error("Failed to fetch recent posts.");
  }
};
