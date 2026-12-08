import prisma from "../lib/prisma.js";

// GET /api/boards
export const getBoards = async (req, res) => {
  try {
    const boards = await prisma.board.findMany({
      where: {
        ownerId: req.user.userId,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      boards,
    });
  } catch (error) {
    console.error("Get boards error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch boards",
    });
  }
};

// GET /api/boards/:boardId
export const getBoard = async (req, res) => {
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
      board,
    });
  } catch (error) {
    console.error("Get board error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch board",
    });
  }
};

// POST /api/boards
export const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Board title is required",
      });
    }

    const board = await prisma.board.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        ownerId: req.user.userId,
        lists: {
          create: [
            { title: "To Do", position: 0 },
            { title: "In Progress", position: 1 },
            { title: "Done", position: 2 },
          ],
        },
      },
      include: {
        lists: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Board created successfully",
      board,
    });
  } catch (error) {
    console.error("Create board error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create board",
    });
  }
};

// PATCH /api/boards/:boardId
export const updateBoard = async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title, description } = req.body;

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Board title cannot be empty",
      });
    }

    const result = await prisma.board.updateMany({
      where: {
        id: boardId,
        ownerId: req.user.userId,
      },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && {
          description: description?.trim() || null,
        }),
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    const updatedBoard = await prisma.board.findUnique({
      where: { id: boardId },
    });

    res.status(200).json({
      success: true,
      message: "Board updated successfully",
      board: updatedBoard,
    });
  } catch (error) {
    console.error("Update board error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update board",
    });
  }
};

// DELETE /api/boards/:boardId
export const deleteBoard = async (req, res) => {
  try {
    const { boardId } = req.params;

    const result = await prisma.board.deleteMany({
      where: {
        id: boardId,
        ownerId: req.user.userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Board not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Board deleted successfully",
    });
  } catch (error) {
    console.error("Delete board error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete board",
    });
  }
};