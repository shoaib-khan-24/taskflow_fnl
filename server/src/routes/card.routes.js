import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { createCard, updateCard, deleteCard, moveCard } from "../controllers/card.controller.js";

const router = express.Router();

// router.use(authenticate);

router.post("/lists/:listId", protect, createCard);
router.patch("/:cardId", protect, updateCard);
router.delete("/:cardId", protect, deleteCard);
router.patch("/:cardId/move", protect, moveCard);

export default router;
