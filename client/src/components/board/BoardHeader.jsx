import { Sparkles, Pencil } from 'lucide-react';
export default function BoardHeader({ board, onEdit, onSummary, disabled }) {
  return <div className="flex flex-wrap items-center justify-between gap-4 mb-8"><div><h1 className="text-2xl font-bold text-slate-900">{board.title}</h1><p className="text-sm text-slate-500 mt-1">{board.description}</p></div><div className="flex gap-2"><button disabled={disabled} onClick={onEdit} className="flex items-center gap-2 px-3 py-2 border rounded-lg text-sm"><Pencil size={16}/> Edit board</button><button disabled={disabled} onClick={onSummary} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm disabled:opacity-50"><Sparkles size={16}/> AI Summary</button></div></div>;
}
