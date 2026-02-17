import { askForApproval } from "../utils/redditUtils.js";
import { initializeScraper } from "../utils/twitterUtils.js";
import { createTweet } from "./aiService.js";

const scraper = await initializeScraper();

// Function to post a tweet
export const postTweet = async (topic) => {
  while (true) {
    try {
      let tweetContent;
      let approved = false;

      while (!approved) {
        tweetContent = await createTweet(topic);
        approved = await askForApproval("tweet", tweetContent);
        if (!approved) console.log("\nGenerating a new tweet...\n");
      }
      console.log("Posting approved tweet:", tweetContent);
      await scraper.sendTweet(tweetContent);
      console.log("Waiting 1 hour before generating the next tweet...");
      await new Promise((resolve) => setTimeout(resolve, 60 * 60 * 1000));
      // return { status: "success", message: "Tweet posted!" };
    } catch (error) {
      console.error("Twitter API Error:", error.message);
      throw new Error("Failed to post tweet.");
    }
  }
};
