// import { StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { ChatGroq } from "@langchain/groq";

import dotenv from "dotenv";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import {
  engagementTemplate,
  redditPostTemplate,
  twitterPostTemplate,
} from "../config/prompt.js";
import { buildPrompt } from "../config/promptBuilder.js";
import { extractAIContent } from "../config/contentExtractor.js";

dotenv.config();

// AI Model Setup
const model = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama3-8b-8192",
  temperature: 0.9, // Making it more engaging and creative
});

// // Function to determine next step
// function shouldContinue(state) {
//   const lastMessage = new AIMessage(state.messages[state.messages.length - 1]);
//   if (lastMessage.tool_calls?.length) return "tools"; // Route to tools if tool calls exist
//   return "__end__"; // Otherwise, stop
// }

// const workflow = new StateGraph(MessagesAnnotation)
//   .addNode("generateContent", generateContent)
//   .addEdge("__start__", "generateContent")
//   .addConditionalEdges("generateContent", shouldContinue);

// const app = workflow.compile();

export const createContent = async (
  topic,
  subreddit,
  postRequirements = {}
) => {
  const prompt = buildPrompt(
    redditPostTemplate,
    topic,
    subreddit,
    postRequirements
  );
  const response = await model.invoke([new HumanMessage(prompt)]);
  // console.log(response);
  const content = extractAIContent(response);
  return content;
};

export const engageWithContent = async (
  originalPost,
  recentMessages,
  platform
) => {
  // console.log("Content :", originalPost, recentMessages, platform);
  const prompt = buildPrompt(
    engagementTemplate,
    originalPost,
    recentMessages,
    platform
  );
  const response = await model.invoke([new HumanMessage(prompt)]);
  const content = extractAIContent(response);
  return content;
};

export const createTweet = async (topic) => {
  const prompt = buildPrompt(twitterPostTemplate, topic);
  const response = await model.invoke([new HumanMessage(prompt)]);
  const content = extractAIContent(response);
  return content;
};
