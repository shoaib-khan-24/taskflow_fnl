import { CalendarDays, MoreHorizontal } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const priorityStyles = {
  HIGH: "bg-red-50 text-red-600",
  MEDIUM: "bg-amber-50 text-amber-600",
  LOW: "bg-emerald-50 text-emerald-600"
};

const TaskCard = ({ task, disabled, onEdit }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, disabled,});

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div 
      ref={setNodeRef}
      style={style}
  
      className="cursor-grab active:cursor-grabbing"
    >
      <article className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">

        <div className="flex justify-between items-start gap-2">
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-md ${priorityStyles[task.priority]}`}
          >
            {task.priority}
          </span>

          <button disabled={disabled} onClick={onEdit} aria-label="Edit task" className="text-slate-400 hover:text-slate-700">
            <MoreHorizontal size={19} />
          </button>
        </div>

        <h3 ref={setActivatorNodeRef} {...attributes} {...listeners} style={{ touchAction: "none" }} className="cursor-grab font-semibold text-sm mt-3 text-slate-800">
          {task.title}
        </h3>

        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          {task.description}
        </p>

        <div className="flex items-center justify-between mt-4 pt-3 border-t">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <CalendarDays size={14} />
            {task.dueDate ? task.dueDate.slice(0, 10) : "No due date"}
          </div>


        </div>

      </article>
    </div>

  );
};

export default TaskCard;