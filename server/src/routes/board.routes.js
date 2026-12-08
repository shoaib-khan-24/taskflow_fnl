import { summarizeBoard } from "../controllers/summary.controller.js";
import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  getBoards,
  getBoard,
  createBoard,
  updateBoard,
  deleteBoard,
} from "../controllers/board.controller.js";

const router = express.Router();

// router.use(authenticate);

router.get("/", protect, getBoards);
router.post("/", protect, createBoard);
router.get("/:boardId", protect, getBoard);
router.post("/:boardId/summary", protect, summarizeBoard);
router.patch("/:boardId", protect, updateBoard);
router.delete("/:boardId", protect, deleteBoard);

export default router;