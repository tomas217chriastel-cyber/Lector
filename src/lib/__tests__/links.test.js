import { describe, it, expect } from 'vitest';
import { linkHref, pageLabel, pageSlugs, targetsOf, suggestAnchor, siteBody, normalize } from '../site.js';

const pages = [
  { id: 'h', name: 'Home', blocks: [{ id: 'b1', t: 'links', items: [{ label: 'Sign in', page: 'l', to: 'email' }] }] },
  { id: 'l', name: '', blocks: [{ id: 'b2', t: 'heading', text: 'Welcome **back**', level: 1 }, { id: 'b3', t: 'text', text: 'Your email', anchor: 'Email' }] }
];

describe('linking buttons to pages and elements', () => {
  it('names a page with no name after its first heading', () => {
    expect(pageLabel(pages[1], 1)).toBe('Welcome back');
    expect(pageLabel({ name: '', blocks: [] }, 2)).toBe('Page 3');
  });
  it('gives that page an address from the heading', () => {
    expect(pageSlugs(pages)).toEqual(['', 'welcome-back']);
  });
  it('builds #/page/element for a button', () => {
    expect(linkHref(pages[0].blocks[0].items[0], pages)).toBe('#/welcome-back/email');
    expect(linkHref({ page: 'l' }, pages)).toBe('#/welcome-back');
    expect(linkHref({ url: 'https://x.com' }, pages)).toBe('https://x.com');
    expect(linkHref({ page: 'gone' }, pages)).toBe('');
  });
  it('lists what a button can point at, named ones with their anchor', () => {
    const tg = targetsOf(pages[1]);
    expect(tg.map((x) => x.anchor)).toEqual(['', 'email']);
    expect(tg[0].label).toBe('Welcome back');
  });
  it('makes a new anchor that is not taken yet', () => {
    expect(suggestAnchor('Welcome back to the site', [])).toBe('welcome-back-to');
    expect(suggestAnchor('Email', ['email'])).toBe('email-2');
  });
  it('renders the button with that address and the element with its id', () => {
    const c = normalize({ pages });
    const html = siteBody(c, [], '');
    expect(html).toContain('href="#/welcome-back/email"');
    expect(html).toContain('id="email"');
  });
  it('keeps an empty page name when loading', () => {
    expect(normalize({ pages }).pages[1].name).toBe('');
  });
});
