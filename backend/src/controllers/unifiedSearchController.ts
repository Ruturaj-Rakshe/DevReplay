import type { Request, Response } from "express";
import { searchUserKnowledge } from "../services/unifiedSearchService.js";

export async function searchKnowledgeController(
  req: Request,
  res: Response,
) {
  try {
    const userId = req.session.userId;
    const query = req.query.q;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    if (typeof query !== "string" || !query.trim()) {
      return res.status(200).json([]);
    }

    const results = await searchUserKnowledge(userId, query);

    return res.status(200).json(results);
  } catch (error) {
    console.error("Unified search failed:", error);

    return res.status(500).json({
      message: "Search failed",
    });
  }
}