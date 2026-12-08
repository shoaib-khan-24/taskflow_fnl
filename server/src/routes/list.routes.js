import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  getLists,
  createList,
  updateList,
  reorderLists,
  deleteList,
} from "../controllers/list.controller.js";

const router = express.Router();

// router.use(authenticate);

router.get("/boards/:boardId", protect, getLists);
router.post("/boards/:boardId", protect, createList);
router.patch("/boards/:boardId/reorder", protect, reorderLists);

router.patch("/:listId", protect, updateList);
router.delete("/:listId", protect, deleteList);

export default router;