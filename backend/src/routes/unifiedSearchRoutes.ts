import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import {searchKnowledgeController} from "../controllers/unifiedSearchController.js"

const searchRouter = Router();

searchRouter.get("/", requireAuth, searchKnowledgeController);

export default searchRouter;
