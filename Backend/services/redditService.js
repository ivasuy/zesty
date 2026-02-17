import {
  askForApproval,
  fetchRecentComments,
  fetchRecentPosts,
  findRelevantSubreddits,
  getAvailableFlair,
  getRedditClient,
  getSubredditPostRequirements,
  sleep,
} from "../utils/redditUtils.js";
import { createContent, engageWithContent } from "./aiService.js";

const reddit = await getRedditClient();

// Function to create a Reddit post
export const postToReddit = async (topic) => {
  try {
    const subreddits = await findRelevantSubreddits(topic);

    for (const subreddit of subreddits) {
      console.log(`Preparing post for r/${subreddit}...`);

      const postRequirements = await getSubredditPostRequirements(subreddit);
      console.log(`Post requirements for r/${subreddit}:`, postRequirements);

      const isLinkPost =
        postRequirements?.body_restriction_policy === "notAllowed";
      const isFlairRequired = postRequirements?.is_flair_required || false;

      let flairs = null;
      let flair = null;

      // Fetch flairs only if required
      if (isFlairRequired) {
        flairs = await getAvailableFlair(subreddit);
        flair =
          flairs && flairs.length > 0
            ? {
                flair_id: flairs[0].flair_template_id,
                flair_text: flairs[0].flair_text,
              }
            : null;
      }

      let postApproved = false;

      while (!postApproved) {
        // Generate AI-powered content tailored to subreddit rules
        const postContent = await createContent(
          topic,
          subreddit,
          postRequirements
        );
        // console.log(`Generated post content:`, postContent);

        const isApproved = await askForApproval(
          "subreddit",
          postContent.title,
          postContent.text || "No text content.",
          subreddit
        );

        if (!isApproved) {
          console.log(
            `Skipping post for r/${subreddit} due to manual rejection.`
          );
          continue; // Skip this subreddit and move to the next
        }

        try {
          let postResponse;
          if (isLinkPost) {
            postResponse = await reddit.getSubreddit(subreddit).submitLink({
              title: postContent.title,
              url: postContent.url,
              flair_id: flair?.flair_id,
              flair_text: flair?.flair_text,
            });
          } else {
            postResponse = await reddit.getSubreddit(subreddit).submitSelfpost({
              title: postContent.title,
              text: postContent.text,
              flair_id: flair?.flair_id,
              flair_text: flair?.flair_text,
            });
          }
          // console.log(`Successfully posted to r/${subreddit}`);
          postApproved = true; // Exit the loop since the post was successful
        } catch (error) {
          console.error(
            `Post rejected for r/${subreddit} because ${error}. Moving to next Subreddit...`
          );
          break; // Skip this subreddit and move to the next
        }
      }
      // Wait 1 hour only if a post was successfully posted
      if (postApproved) {
        console.log(`Successfully posted to r/${subreddit}`);
        // Return success immediately so `postAndEngage` can start engagement
        setTimeout(async () => {
          console.log(`Waiting 1 hour before the next post...`);
          await new Promise((resolve) => setTimeout(resolve, 60 * 60 * 1000));
        }, 0); // Asynchronous delay after returning
        return { status: "success", message: `Posted to r/${subreddit}` };
      }
    }
    return { status: "success", message: "All posts scheduled successfully!" };
  } catch (error) {
    console.error("Reddit Auto-Posting Error:", error.message);
    throw new Error("Failed to automate Reddit posting.");
  }
};

// Comment on selected posts (with manual approval)
export const engageWithPosts = async (subreddit, topic) => {
  try {
    let posts = await fetchRecentPosts(subreddit, topic);
    if (posts.length === 0) {
      console.log("No recent posts found to engage with.");
      return { status: "success", message: "No posts found." };
    }

    for (const post of posts) {
      let commentPosted = false;

      while (!commentPosted) {
        console.log(`Generating comment for post: ${post.title}`);

        const recentComments = await fetchRecentComments(post.id);
        const commentContent = await engageWithContent(
          { title: post.title, content: post.selftext },
          recentComments,
          "Reddit"
        );

        if (!commentContent) {
          console.log("No valid comment generated. Moving to the next post.");
          break; // Move to the next post
        }

        const approved = await askForApproval(
          "comment",
          post.title,
          post.selftext || "No text content.",
          commentContent
        );

        if (!approved) {
          console.log("Comment declined. Finding a new post...");
          break; // Move to the next post instead of waiting
        }

        try {
          console.log(`Posting comment: ${commentContent}`);
          await post.reply(commentContent);
          console.log("Comment posted successfully.");
          commentPosted = true; // Exit the loop since the comment was posted
        } catch (error) {
          console.error("Failed to post comment. Retrying with a new post...");
          break; // Move to the next post
        }
      }

      // Only wait if a comment was successfully posted
      if (commentPosted) {
        console.log("Waiting for 2-3 minutes before the next comment...");
        await sleep();
      }
    }

    return { status: "success", message: "Engagement complete." };
  } catch (error) {
    console.error("Reddit API Error (Commenting):", error.message);
    throw new Error("Failed to engage with posts.");
  }
};

// Function to handle both posting and engagement in a single request
export const postAndEngage = async (topic) => {
  while (true) {
    try {
      let postApproved = false;
      // Keep asking for approval until a post is successfully posted
      while (!postApproved) {
        const postResult = await postToReddit(topic); // Ensure post is approved and successfully posted
        postApproved = postResult?.status === "success";
      }

      console.log("Starting engagement...");
      // Run engagement with a time limit
      const engagementPromise = engageWithPosts(null, topic);
      const engagementTimeout = new Promise((resolve) =>
        setTimeout(() => {
          console.log("Stopping engagement after 1 hour...");
          resolve();
        }, 60 * 60 * 1000)
      );
      // Wait for the first of either engagement completion or the timeout
      await Promise.race([engagementPromise, engagementTimeout]);
    } catch (error) {
      console.error("Reddit Post-and-Engage Error:", error.message);
    }
  }
};
