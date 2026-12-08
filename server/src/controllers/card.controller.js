import prisma from "../lib/prisma.js";

// CREATE CARD
export const createCard = async (req, res) => {
  try {
    const { listId } = req.params;
    const { title, description, priority, dueDate } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Card title is required",
      });
    }

    const list = await prisma.list.findFirst({
      where: {
        id: listId,
        board: {
          ownerId: req.user.userId,
        },
      },
      include: {
        cards: {
          select: { position: true },
          orderBy: { position: "desc" },
          take: 1,
        },
      },
    });

    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found",
      });
    }

    if (priority !== undefined && !["LOW", "MEDIUM", "HIGH"].includes(priority)) return res.status(400).json({ message: "Invalid priority" });
    if (dueDate && Number.isNaN(new Date(dueDate).getTime())) return res.status(400).json({ message: "Invalid due date" });
    const position = (list.cards[0]?.position ?? -1) + 1;

    const card = await prisma.card.create({
      data: {
        title: title.trim(),
        description,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        position,
        listId,
      },
    });

    return res.status(201).json({
      success: true,
      card,
    });
  } catch (error) {
    console.error("Create card error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create card",
    });
  }
};


// UPDATE CARD
export const updateCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { title, description, priority, dueDate } = req.body;

    const existingCard = await prisma.card.findFirst({
      where: {
        id: cardId,
        list: {
          board: {
            ownerId: req.user.userId,
          },
        },
      },
    });

    if (!existingCard) {
      return res.status(404).json({
        success: false,
        message: "Card not found",
      });
    }

    const data = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Card title cannot be empty",
        });
      }
      data.title = title.trim();
    }

    if (description !== undefined) {
      data.description = description;
    }

    if (priority !== undefined) {
      if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority",
        });
      }
      data.priority = priority;
    }

    if (dueDate !== undefined) {
      const parsedDate = dueDate === null ? null : new Date(dueDate);

      if (parsedDate && Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid due date",
        });
      }

      data.dueDate = parsedDate;
    }

    const card = await prisma.card.update({
      where: { id: cardId },
      data,
    });

    return res.status(200).json({
      success: true,
      card,
    });
  } catch (error) {
    console.error("Update card error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update card",
    });
  }
};


// DELETE CARD
export const deleteCard = async (req, res) => {
  try {
    const { cardId } = req.params;

    const result = await prisma.card.deleteMany({
      where: {
        id: cardId,
        list: {
          board: {
            ownerId: req.user.userId,
          },
        },
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Card not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Card deleted successfully",
    });
  } catch (error) {
    console.error("Delete card error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete card",
    });
  }
};


export const moveCard = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { destinationListId, destinationIndex } = req.body;
    if (destinationIndex !== undefined && (!Number.isInteger(destinationIndex) || destinationIndex < 0)) return res.status(400).json({ message: "Invalid destination index" });
    const userId = req.user.userId;

    if (!destinationListId || typeof destinationListId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Destination list ID is required",
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      // Find the card and verify that its board belongs to this user.
      const card = await tx.card.findFirst({
        where: {
          id: cardId,
          list: {
            board: {
              ownerId: userId,
            },
          },
        },
        include: {
          list: {
            select: {
              boardId: true,
            },
          },
        },
      });

      if (!card) {
        return { error: "Card not found", status: 404 };
      }

      // Verify that the destination list belongs to the same board.
      const destinationList = await tx.list.findFirst({
        where: {
          id: destinationListId,
          boardId: card.list.boardId,
          board: {
            ownerId: userId,
          },
        },
      });

      if (!destinationList) {
        return {
          error: "Destination list not found",
          status: 404,
        };
      }

      const destinationCards = await tx.card.findMany({ where: { listId: destinationListId, id: { not: cardId } }, orderBy: [{ position: "asc" }, { id: "asc" }] });
      const index = Math.min(destinationIndex ?? destinationCards.length, destinationCards.length);
      const ids = destinationCards.map(c => c.id);
      ids.splice(index, 0, cardId);
      for (const [position, id] of ids.entries()) {
        await tx.card.update({ where: { id }, data: { listId: destinationListId, position } });
      }
      if (card.listId !== destinationListId) {
        const remaining = await tx.card.findMany({ where: { listId: card.listId }, orderBy: [{ position: "asc" }, { id: "asc" }] });
        for (const [position, c] of remaining.entries()) await tx.card.update({ where: { id: c.id }, data: { position } });
      }
      const updatedCard = await tx.card.findUnique({ where: { id: cardId } });

      return { card: updatedCard };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Card moved successfully",
      card: result.card,
    });
  } catch (error) {
    console.error("Move card error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to move card",
    });
  }
};
