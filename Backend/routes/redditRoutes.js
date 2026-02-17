import express from "express";
import {
  engageWithPosts,
  postAndEngage,
  postToReddit,
} from "../services/redditService.js";

const router = express.Router();

// Generate AI Content & Post to Reddit
router.post("/post", async (req, res) => {
  try {
    const { topic } = req.body;
    const response = await postToReddit(topic);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Engage with recent Reddit posts based on topic (with approval)
router.post("/engage", async (req, res) => {
  try {
    const { subreddit, topic } = req.body;
    const response = await engageWithPosts(subreddit || null, topic);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Single Route for Posting & Engaging
router.post("/post-and-engage", async (req, res) => {
  try {
    const { topic } = req.body;
    postAndEngage(topic);
    res.json({ status: "running", message: "Post-and-engage cycle started." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
