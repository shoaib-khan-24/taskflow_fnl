import { Plus } from 'lucide-react';
export default function Header({ onCreate, disabled }) {
  return <header className="h-16 border-b bg-white px-6 flex items-center justify-between"><span className="text-sm font-medium text-slate-500">Workspace / Boards</span><button disabled={disabled} onClick={onCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 disabled:opacity-50"><Plus size={17}/> New board</button></header>;
}
