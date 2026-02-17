import pkg from "enquirer";
const { Select, Input } = pkg;

export async function mainMenu() {
  const prompt = new Select({
    name: "action",
    message: "What would you like to do?",
    choices: [
      "Post on Twitter",
      "Post on Reddit",
      "Engage with Reddit Posts",
      "Exit",
    ],
  });
  return prompt.run();
}

export async function askTopic() {
  const prompt = new Input({
    message: "Enter the topic or idea for your post:",
  });
  return prompt.run();
}

export async function askSubreddit() {
  const prompt = new Input({
    message: "Enter subreddit (without r/):",
  });
  return prompt.run();
}
