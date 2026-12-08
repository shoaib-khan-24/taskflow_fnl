import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { useDroppable } from "@dnd-kit/core";

import { Plus, MoreHorizontal } from "lucide-react";
import TaskCard from "./TaskCard";

const BoardColumn = ({ list, disabled, onEdit, onAdd, onCardEdit }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: list.id, disabled,
  });

  return (
    <section className="w-80 shrink-0">

      <div className="flex items-center justify-between mb-4">

        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${list.color}`} />

          <h2 className="font-semibold text-sm text-slate-800">
            {list.title}
          </h2>

          <span className="text-xs text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
            {list.tasks.length}
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <button disabled={disabled} onClick={onAdd} aria-label="Add task" className="hover:text-indigo-600">
            <Plus size={18} />
          </button>

          <button disabled={disabled} onClick={onEdit} aria-label="Edit list" className="hover:text-indigo-600">
            <MoreHorizontal size={18} />
          </button>
        </div>

      </div>

      <div
        ref={setNodeRef}
        className={`min-h-40 space-y-3 rounded-xl transition-colors ${
          isOver ? "bg-indigo-50 ring-2 ring-indigo-200" : ""
        }`}
      >
        <SortableContext
          items={list.tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          {list.tasks.map((task) => (
            <TaskCard key={task.id} task={task} disabled={disabled} onEdit={() => onCardEdit(task)} />
          ))}
        </SortableContext>

        <button disabled={disabled} onClick={onAdd} className="w-full flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-xl py-3 text-sm text-slate-500 hover:bg-white hover:text-indigo-600">
          <Plus size={16} />
          Add a task
        </button>
      </div>

    </section>
  );
};

export default BoardColumn;
