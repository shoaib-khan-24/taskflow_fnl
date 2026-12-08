import { useEffect, useState } from 'react';
import { DndContext, PointerSensor, KeyboardSensor, pointerWithin, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import BoardHeader from '../components/board/BoardHeader';
import BoardColumn from '../components/board/BoardColumn';
import api from '../services/api';
import Editor from '../components/board/Editor';

export default function Board() {
  const [boards, setBoards] = useState([]);
  const [board, setBoard] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const [summary, setSummary] = useState('');
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  async function load(id) {
    const { data } = await api.get('/boards');
    setBoards(data.boards);
    const selected = data.boards.find(b => b.id === id) || data.boards[0];
    setBoard(selected ? (await api.get(`/boards/${selected.id}`)).data.board : null);
  }

  async function run(action) {
    setBusy(true); setError('');
    try { await action(); } catch (err) { setError(err.response?.data?.message || 'Something went wrong. Please try again.'); } finally { setBusy(false); }
  }

  useEffect(() => { run(() => load()); }, []);

  function open(kind, item, parentId) { setEditor({ kind, item, parentId }); }
  async function save(values) {
    await run(async () => {
      const { kind, item, parentId } = editor;
      const base = kind === 'board' ? '/boards' : kind === 'list' ? '/lists' : '/cards';
      const path = item ? `${base}/${item.id}` : kind === 'board' ? base : `${base}/${kind === 'list' ? 'boards' : 'lists'}/${parentId}`;
      const { data } = await (item ? api.patch(path, values) : api.post(path, values));
      setEditor(null); setSummary('');
      await load(kind === 'board' ? data.board.id : board.id);
    });
  }
  async function remove() {
    if (!window.confirm(`Delete this ${editor.kind}? This cannot be undone.`)) return;
    await run(async () => {
      const { kind, item } = editor;
      await api.delete(`/${kind === 'board' ? 'boards' : kind === 'list' ? 'lists' : 'cards'}/${item.id}`);
      setEditor(null); setSummary(''); await load(board.id);
    });
  }
  function handleDragEnd({ active, over }) {
    if (!over || active.id === over.id || busy) return;
    const source = board.lists.find(l => l.cards.some(c => c.id === active.id));
    const target = board.lists.find(l => l.id === over.id || l.cards.some(c => c.id === over.id));
    if (!source || !target) return;
    const index = target.cards.findIndex(c => c.id === over.id);
    if (source.id === target.id && index === -1) return;
    run(async () => {
      await api.patch(`/cards/${active.id}/move`, { destinationListId: target.id, destinationIndex: index === -1 ? target.cards.length : index });
      setSummary(''); await load(board.id);
    });
  }
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Sidebar boards={boards} selected={board?.id} disabled={busy} onSelect={id => run(async () => { setSummary(''); await load(id); })} onCreate={() => open('board')} />
      <main className="flex-1 min-w-0">
        <Header onCreate={() => open('board')} disabled={busy} />
        <div className="p-4 lg:p-8">
          {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error} <button className="underline ml-2" onClick={() => setError('')}>Dismiss</button></div>}
          {busy && <p role="status" className="text-xs text-slate-500 mb-3">Loading / saving…</p>}
          {!board && !busy && <div className="border border-dashed rounded-xl p-10 text-center"><h2 className="font-semibold text-xl">Your workspace is ready</h2><p className="text-slate-500 my-3">Create a board to start organizing your tasks.</p><button className="bg-indigo-600 text-white rounded-lg px-4 py-2" onClick={() => open('board')}>Create board</button></div>}
          {board && <>
            <BoardHeader board={board} disabled={busy} onEdit={() => open('board', board)} onSummary={() => run(async () => { setSummary((await api.post(`/boards/${board.id}/summary`)).data.summary); })} />
            {summary && <section className="bg-white border rounded-xl p-4 mb-5"><div className="flex justify-between"><h2 className="font-semibold">AI board summary</h2><button onClick={() => setSummary('')} aria-label="Close summary">×</button></div><p className="text-sm text-slate-600 whitespace-pre-wrap mt-2">{summary}</p></section>}
            <DndContext sensors={sensors} collisionDetection={args => { const hits = pointerWithin(args); return hits.length ? hits : args.pointerCoordinates ? [] : closestCenter(args); }} onDragEnd={handleDragEnd}>
              <div className="flex gap-5 overflow-x-auto pb-6 items-start">
                {board.lists.map((list, index) => <BoardColumn key={list.id} list={{ ...list, tasks: list.cards, color: ['bg-slate-400','bg-blue-500','bg-green-500'][index % 3] }} disabled={busy} onEdit={() => open('list', list)} onAdd={() => open('card', null, list.id)} onCardEdit={card => open('card', card)} />)}
                <button disabled={busy} onClick={() => open('list', null, board.id)} className="shrink-0 w-64 border border-dashed rounded-xl p-3 flex items-center gap-2 text-slate-500 hover:bg-white"><Plus size={17}/> Add list</button>
              </div>
            </DndContext>
          </>}
        </div>
      </main>
      {editor && <Editor key={`${editor.kind}-${editor.item?.id || 'new'}`} editor={editor} busy={busy} error={error} onSave={save} onDelete={remove} onClose={() => setEditor(null)} />}
    </div>
  );
}
