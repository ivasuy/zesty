import axios from "axios";
const BASE_URL = "http://localhost:3000/api";

export async function postToRedditAPI(topic, subreddit) {
  const res = await axios.post(`${BASE_URL}/reddit/post`, {
    topic,
    subreddit,
  });
  return res.data;
}

export async function engageRedditAPI(topic, subreddit) {
  const res = await axios.post(`${BASE_URL}/reddit/engage`, {
    topic,
    subreddit,
  });
  return res.data;
}

export async function postToTwitterAPI(topic) {
  const res = await axios.post(`${BASE_URL}/twitter/tweet`, {
    topic,
  });
  return res.data;
}
