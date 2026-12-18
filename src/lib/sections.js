import { t } from './i18n.jsx';

// The five main sections and the routes that belong to each.
export const SECTIONS = [
  ['home', 'portfolio', 'portfolio', ['home']],
  ['lessons', 'learn', 'learn', ['learn', 'lessons', 'lesson', 'shortcuts', 'mentor']],
  ['tests', 'practise', 'practise', ['practise', 'tests', 'test', 'exercises', 'exercise', 'challenges', 'quiz']],
  ['tools', 'tools', 'tools', ['tools']],
  ['library', 'library', 'library', ['library']]
];
export const sectionOf = (page) => SECTIONS.findIndex((s) => s[3].includes(page));

// Tabs inside Learn and Practise: [href, label, active]
export const learnTabs = (page) => [
  ['#lessons', t('lessons'), page === 'lessons'],
  ['#shortcuts', t('shortcuts'), page === 'shortcuts'],
  ['#mentor', t('mentor'), page === 'mentor']
];
export const practiseTabs = (page) => [
  ['#tests', t('tests'), page === 'tests'],
  ['#exercises', t('exercises'), page === 'exercises'],
  ['#challenges', t('challenges'), page === 'challenges'],
  ['#quiz', t('quiz'), page === 'quiz']
];
