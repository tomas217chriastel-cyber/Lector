import { t } from './i18n.jsx';

// The four main sections and the routes that belong to each.
export const SECTIONS = [
  ['home', 'portfolio', 'portfolio', ['home']],
  ['learn', 'learn', 'learn', ['learn', 'lessons', 'lesson', 'shortcuts', 'mentor', 'programs']],
  ['practise', 'practise', 'practise', ['practise', 'tests', 'test', 'exercises', 'exercise', 'challenges', 'quiz']],
  ['library', 'library', 'library', ['library', 'boards', 'board', 'tools']]
];
export const sectionOf = (page) => SECTIONS.findIndex((s) => s[3].includes(page));

// Tabs inside Learn and Library: [href, label, active]
export const learnTabs = (page) => [
  ['#learn', t('lessons'), page !== 'mentor'],
  ['#mentor', t('mentor'), page === 'mentor']
];
export const libraryTabs = (page) => [
  ['#library', t('files'), page === 'library'],
  ['#boards', t('moodboards'), page === 'boards' || page === 'board'],
  ['#tools', t('tools'), page === 'tools']
];
