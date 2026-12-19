// Tool slots: tools register themselves here and the Library's Tools tab lists
// whatever is registered. A new tool is one registerTool() call: no menu,
// route or page changes. place: 'tools' (Library › Tools) or 'hidden' (used
// elsewhere, e.g. the trend quiz lives in Practise).
const slots = new Map();

export function registerTool(tool) {
  if (!tool || !tool.id || !tool.C) throw new Error('registerTool needs id and C');
  slots.set(tool.id, { glyph: '•', apps: ['ae', 'pr', 'fl'], place: 'tools', order: slots.size, ...tool });
}
export const toolById = (id) => slots.get(id) || null;
export function toolsFor(app = 'all', place = 'tools') {
  return [...slots.values()].filter((x) => x.place === place && (app === 'all' || x.apps.includes(app))).sort((a, b) => a.order - b.order);
}
export const allTools = () => [...slots.values()];
