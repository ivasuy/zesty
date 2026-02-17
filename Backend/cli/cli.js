#!/usr/bin/env node

import { showBanner, showSuccessBox } from "./ui.js";
import { mainMenu, askTopic, askSubreddit } from "./prompts.js";
import { postToRedditAPI, postToTwitterAPI, engageRedditAPI } from "./api.js";
import ora from "ora";

async function runAgent() {
  await showBanner();

  while (true) {
    const action = await mainMenu();

    if (action === "Exit") {
      console.log("👋 Bye!");
      process.exit(0);
    }

    const topic = await askTopic();

    if (action === "Post on Reddit") {
      const subreddit = await askSubreddit();
      const spinner = ora("Posting to Reddit...").start();
      try {
        const response = await postToRedditAPI(topic, subreddit);
        spinner.succeed("Reddit post published!");
        showSuccessBox(response.message || JSON.stringify(response));
      } catch (e) {
        spinner.fail("Failed to post to Reddit");
      }
    }

    if (action === "Post on Twitter") {
      const spinner = ora("Tweeting...").start();
      const response = await postToTwitterAPI(topic);
      spinner.succeed("Tweet posted!");
      showSuccessBox(response.message || JSON.stringify(response));
    }

    if (action === "Engage with Reddit Posts") {
      const subreddit = await askSubreddit();
      const spinner = ora("Engaging on Reddit...").start();
      try {
        const response = await engageRedditAPI(topic, subreddit);
        spinner.succeed("Engaged with Reddit posts!");
        showSuccessBox(response.message || JSON.stringify(response));
      } catch (e) {
        spinner.fail("Failed to engage with Reddit posts");
      }
    }
  }
}

runAgent();
