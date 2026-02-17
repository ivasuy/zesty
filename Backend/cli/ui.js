import figlet from "figlet";
import chalk from "chalk";
import gradient from "gradient-string";
import boxen from "boxen";

export async function showBanner() {
  console.clear();
  console.log(
    gradient.rainbow(
      figlet.textSync("Zesty", {
        horizontalLayout: "default",
        font: "Standard",
      })
    )
  );
}

export function showSuccessBox(message) {
  console.log(
    boxen(message, {
      padding: 1,
      margin: 1,
      borderStyle: "round",
      borderColor: "green",
      title: "Result",
      titleAlignment: "center",
    })
  );
}
