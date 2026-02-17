import express from "express";
import { createServer } from "http";
import cors from "cors";
import dotenv from "dotenv";
import twitterRoutes from "./routes/twitterRoutes.js";
import redditRoutes from "./routes/redditRoutes.js";

dotenv.config();

const app = express();
const server = createServer(app);

app.use(express.json());
app.use(cors());
app.use("/api/twitter", twitterRoutes);
app.use("/api/reddit", redditRoutes);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
