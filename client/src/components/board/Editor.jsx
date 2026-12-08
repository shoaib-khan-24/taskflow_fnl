import { useState } from 'react';

export default function Editor({ editor, busy, error, onSave, onDelete, onClose }) {
  const { kind, item } = editor;
  const [title, setTitle] = useState(item?.title || '');
  const [description, setDescription] = useState(item?.description || '');
  const [priority, setPriority] = useState(item?.priority || 'MEDIUM');
  const [dueDate, setDueDate] = useState(item?.dueDate?.slice(0, 10) || '');
  const input = 'w-full border border-slate-300 rounded-md px-3 py-2 mt-1';
  return <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" onKeyDown={e => { if (e.key === 'Escape' && !busy) onClose(); }}>
    <form role="dialog" aria-modal="true" aria-label={`${item ? 'Edit' : 'Create'} ${kind}`} className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg space-y-4" onSubmit={e => { e.preventDefault(); if (!title.trim()) return; onSave({ title: title.trim(), ...(kind !== 'list' && { description }), ...(kind === 'card' && { priority, dueDate: dueDate || null }) }); }}>
      <h2 className="text-xl font-semibold">{item ? 'Edit' : 'Create'} {kind === 'card' ? 'task' : kind}</h2>
      <label className="block text-sm">Title<input autoFocus required maxLength={120} className={input} value={title} onChange={e => setTitle(e.target.value)} /></label>
      {kind !== 'list' && <label className="block text-sm">Description<textarea maxLength={2000} rows={3} className={input} value={description} onChange={e => setDescription(e.target.value)} /></label>}
      {kind === 'card' && <><label className="block text-sm">Priority<select className={input} value={priority} onChange={e => setPriority(e.target.value)}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></label><label className="block text-sm">Due date<input type="date" className={input} value={dueDate} onChange={e => setDueDate(e.target.value)} /></label></>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2 items-center">{item && <button type="button" disabled={busy} className="text-red-600 text-sm mr-auto" onClick={onDelete}>Delete</button>}<button type="button" disabled={busy} className="border rounded-lg px-3 py-2 ml-auto" onClick={onClose}>Cancel</button><button disabled={busy} className="bg-indigo-600 text-white rounded-lg px-4 py-2 disabled:opacity-50">{busy ? 'Saving…' : 'Save'}</button></div>
    </form>
  </div>;
}
