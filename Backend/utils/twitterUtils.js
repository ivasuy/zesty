import fs from "fs";
import { Scraper } from "agent-twitter-client";
import dotenv from "dotenv";
import { Cookie } from "tough-cookie";

dotenv.config();
let scraper;

// Load cookies from file
export const loadCookies = () => {
  const load = fs.readFileSync("./cookies.json", "utf-8");
  const parsed = JSON.parse(load);
  return parsed.reduce((acc, current) => {
    const cookie = Cookie.fromJSON(current);
    acc.push(cookie);
    return acc;
  }, []);
};

// Save cookies to file
export const saveCookies = (cookies) => {
  try {
    fs.writeFileSync("cookies.json", JSON.stringify(cookies));
    console.log("Cookies saved successfully!");
  } catch (error) {
    console.error("Error saving cookies:", error.message);
  }
};

// Function to initialize Twitter Scraper with saved cookies
export const initializeScraper = async () => {
  try {
    if (!scraper) {
      scraper = new Scraper();
      const cookies = loadCookies();
      if (cookies && cookies.length > 0) {
        console.log("Using saved Twitter cookies...");
        await scraper.setCookies(cookies);
      } else {
        console.log("No saved cookies found. Logging in...");
        // try {
        const response = await scraper.login(
          process.env.TWITTER_USERNAME,
          process.env.TWITTER_PASSWORD
        );
        //   console.log("Login response:", response);
        // } catch (loginError) {
        //   console.error("Login failed:", loginError.message);
        //   throw new Error("Twitter login process failed.");
        // }
        const newCookies = await scraper.getCookies();
        // console.log("New Cookies:", newCookies);
        saveCookies(newCookies);
      }
    }
    return scraper;
  } catch (error) {
    console.error("Twitter Scraper Initialization Error:", error.message);
    throw new Error("Failed to initialize Twitter session.");
  }
};
