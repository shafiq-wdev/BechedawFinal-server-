import { z } from "zod";
import { recommend } from "../services/aiService.js";

const schema = z.object({ query: z.string().min(1).max(500) });

export const assistant = async (req, res, next) => {
  try {
    const { query } = schema.parse(req.body);
    res.json(await recommend(query));
  } catch (e) { next(e); }
};
