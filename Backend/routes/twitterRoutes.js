import express from "express";
import { postTweet } from "../services/twitterService.js";

const router = express.Router();

router.post("/tweet", async (req, res) => {
  try {
    const { topic } = req.body;
    const response = await postTweet(topic);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
