import fs from "fs";

// Load Zesty's agent personality from config file
const agentConfig = JSON.parse(
  fs.readFileSync("./config/agentConfig.json", "utf-8")
);

export function buildPrompt(
  template,
  topic = "",
  subreddit = "",
  postRequirements = "",
  originalPost = "",
  recentMessages = "",
  platform = ""
) {
  let prompt = `
    ${agentConfig.system}
    Bio: ${agentConfig.bio.join(" | ")}
    Lore: ${agentConfig.lore.join(" | ")}
    Style Guidelines:
    - ${agentConfig.style.all.join("\n- ")}
  `;

  const subredditRequirements = postRequirements
    ? `\n# Subreddit-Specific Requirements:\n${JSON.stringify(
        postRequirements,
        null,
        2
      )}`
    : "\n# Subreddit-Specific Requirements:\n(No special requirements found for this subreddit)";

  prompt += `\n# Task\n${template}`
    .replace("{{recentMessages}}", recentMessages || "")
    .replace("{{originalPost}}", originalPost || "")
    .replace("{{topic}}", topic || "")
    .replace("{{platform}}", platform || "")
    .replace("{{postRequirements}}", subredditRequirements)
    .replace("{{subreddit}}", subreddit || "");

  return prompt.trim();
}
