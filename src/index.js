import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import routes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

const port = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const { createAuth } = await import("./auth.js");
  const client = mongoose.connection.getClient();
  const db = client.db();
  const auth = createAuth(client, db);
  app.locals.auth = auth;

  // BetterAuth handler expects Fetch API Request objects; wrap for Express
  app.use("/auth", async (req, res, next) => {
    try {
      const url = new URL(req.originalUrl, `http://localhost:${port}`);
      const fetchReq = new Request(url.toString(), {
        method: req.method,
        headers: req.headers,
        body:
          req.method !== "GET" && req.method !== "HEAD" && req.body
            ? JSON.stringify(req.body)
            : undefined,
      });
      const fetchResp = await auth.handler(fetchReq);
      if (fetchResp.status === 404) return next();
      res.status(fetchResp.status);
      fetchResp.headers.forEach((value, key) => {
        if (key.toLowerCase() === "set-cookie") res.append(key, value);
        else res.setHeader(key, value);
      });
      if (fetchResp.body) {
        for await (const chunk of fetchResp.body) {
          res.write(chunk);
        }
      }
      res.end();
    } catch (e) {
      next(e);
    }
  });

  app.use("/api", routes);
  app.use(errorHandler);

  app.listen(port, () => console.log(`Server on ${port}`));
}).catch((e) => { console.error(e); process.exit(1); });
