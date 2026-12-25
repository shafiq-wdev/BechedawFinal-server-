import { Router } from "express";
import { assistant } from "../controllers/aiController.js";

const r = Router();
r.post("/ai/assistant", assistant);

export default r;
