import { LayoutDashboard, Plus, FolderKanban, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ boards, selected, onSelect, onCreate, disabled }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  async function handleLogout() { try { await logout(); navigate('/login', { replace: true }); } catch { alert('Logout failed. Please try again.'); } }
  return <aside className="w-full md:w-64 shrink-0 border-r bg-white md:min-h-screen flex flex-col">
    <div className="p-5 border-b flex items-center gap-2"><div className="bg-indigo-600 text-white p-2 rounded-lg"><LayoutDashboard size={20}/></div><h1 className="text-xl font-bold">TaskFlow</h1></div>
    <div className="p-4"><p className="font-semibold text-sm">My Workspace</p><div className="flex items-center justify-between mt-6 mb-2"><span className="text-xs font-semibold text-slate-400">YOUR BOARDS</span><button disabled={disabled} onClick={onCreate} aria-label="Create board"><Plus size={18}/></button></div>
    {boards.map(b => <button key={b.id} disabled={disabled} onClick={() => onSelect(b.id)} className={`flex items-center gap-2 w-full p-2.5 rounded-lg text-sm text-left ${selected === b.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'hover:bg-slate-100 text-slate-600'}`}><FolderKanban size={17} className="shrink-0"/><span className="truncate">{b.title}</span></button>)}
    {!boards.length && <p className="text-xs text-slate-500">No boards yet.</p>}</div>
    <div className="mt-auto border-t p-4"><p className="font-semibold text-sm truncate">{user?.name}</p><p className="text-xs text-slate-500 truncate">{user?.email}</p><button onClick={handleLogout} className="flex items-center gap-2 mt-3 text-sm text-red-600"><LogOut size={17}/> Logout</button></div>
  </aside>;
}
