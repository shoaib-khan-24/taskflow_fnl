import prisma from "../lib/prisma.js";

// GET /api/lists/boards/:boardId
export const getLists = async (req, res) => {
  try {
    const { boardId } = req.params;

    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
        ownerId: req.user.userId,
      },
      include: {
        lists: {
          orderBy: { position: "asc" },
          include: {
            cards: {
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    res.status(200).json({
      success: true,
      lists: board.lists,
    });
  } catch (error) {
    console.error("Get lists error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch lists",
    });
  }
};

// POST /api/lists/boards/:boardId
export const createList = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "List title is required",
      });
    }

    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
        ownerId: req.user.userId,
      },
      include: {
        lists: {
          select: { position: true },
        },
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    const nextPosition =
      board.lists.length === 0
        ? 0
        : Math.max(...board.lists.map((list) => list.position)) + 1;

    const list = await prisma.list.create({
      data: {
        title: title.trim(),
        position: nextPosition,
        boardId,
      },
      include: {
        cards: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "List created successfully",
      list,
    });
  } catch (error) {
    console.error("Create list error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create list",
    });
  }
};

// PATCH /api/lists/:listId
export const updateList = async (req, res) => {
  try {
    const { listId } = req.params;
    const { title } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid list title is required",
      });
    }

    const result = await prisma.list.updateMany({
      where: {
        id: listId,
        board: {
          ownerId: req.user.userId,
        },
      },
      data: {
        title: title.trim(),
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "List not found",
      });
    }

    const updatedList = await prisma.list.findUnique({
      where: { id: listId },
    });

    res.status(200).json({
      success: true,
      message: "List updated successfully",
      list: updatedList,
    });
  } catch (error) {
    console.error("Update list error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update list",
    });
  }
};

// PATCH /api/lists/boards/:boardId/reorder
export const reorderLists = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { listIds } = req.body;

    if (
      !Array.isArray(listIds) ||
      !listIds.every((id) => typeof id === "string") ||
      new Set(listIds).size !== listIds.length
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid array of unique list IDs",
      });
    }

    const board = await prisma.board.findFirst({
      where: {
        id: boardId,
        ownerId: req.user.userId,
      },
      include: {
        lists: {
          select: { id: true },
        },
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    const existingIds = board.lists.map((list) => list.id);

    // Ensure every existing list is included exactly once.
    if (
      listIds.length !== existingIds.length ||
      !existingIds.every((id) => listIds.includes(id))
    ) {
      return res.status(400).json({
        success: false,
        message: "List IDs must match all lists belonging to this board",
      });
    }

    await prisma.$transaction(
      listIds.map((id, index) =>
        prisma.list.update({
          where: { id },
          data: { position: index },
        })
      )
    );

    const updatedLists = await prisma.list.findMany({
      where: { boardId },
      orderBy: { position: "asc" },
    });

    res.status(200).json({
      success: true,
      message: "Lists reordered successfully",
      lists: updatedLists,
    });
  } catch (error) {
    console.error("Reorder lists error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reorder lists",
    });
  }
};

// DELETE /api/lists/:listId
export const deleteList = async (req, res) => {
  try {
    const { listId } = req.params;

    const result = await prisma.list.deleteMany({
      where: {
        id: listId,
        board: {
          ownerId: req.user.userId,
        },
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "List not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "List deleted successfully",
    });
  } catch (error) {
    console.error("Delete list error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete list",
    });
  }
};