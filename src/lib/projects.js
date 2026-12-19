// Projects (foundation, no menu yet): group library files, moodboards and a
// portfolio page design under one client or project. Stored in progress as
// p.projects, so it syncs with the rest. Pure helpers + one hook.
import { useProgress } from './store.jsx';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const KINDS = ['files', 'boards'];

export function newProject(name, color = '#a78bfa') {
  return { id: uid(), name: String(name || 'Project').slice(0, 60), color, created: Date.now(), files: [], boards: [], site: null, notes: '' };
}
export function addTo(list, projectId, kind, id) {
  if (!KINDS.includes(kind)) throw new Error('unknown kind ' + kind);
  return list.map((p) => (p.id === projectId && !p[kind].includes(id) ? { ...p, [kind]: [...p[kind], id] } : p));
}
export function removeFrom(list, projectId, kind, id) {
  return list.map((p) => (p.id === projectId ? { ...p, [kind]: p[kind].filter((x) => x !== id) } : p));
}
// every project an item belongs to
export const projectsOf = (list, kind, id) => list.filter((p) => (p[kind] || []).includes(id));
// drop ids of files or boards that no longer exist
export function prune(list, { files, boards }) {
  const f = new Set(files), b = new Set(boards);
  return list.map((p) => ({ ...p, files: p.files.filter((x) => f.has(x)), boards: p.boards.filter((x) => b.has(x)) }));
}

export function useProjects() {
  const { p, change } = useProgress();
  const list = p.projects || [];
  const set = (fn) => change((d) => { d.projects = fn(d.projects || []); });
  return {
    list,
    create: (name, color) => { const pr = newProject(name, color); set((l) => [...l, pr]); return pr; },
    rename: (id, name) => set((l) => l.map((x) => (x.id === id ? { ...x, name } : x))),
    remove: (id) => set((l) => l.filter((x) => x.id !== id)),
    add: (id, kind, item) => set((l) => addTo(l, id, kind, item)),
    take: (id, kind, item) => set((l) => removeFrom(l, id, kind, item)),
    saveSite: (id, site) => set((l) => l.map((x) => (x.id === id ? { ...x, site } : x)))
  };
}
