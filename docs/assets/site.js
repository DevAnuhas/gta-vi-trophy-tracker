import { links, tasks } from './trophies.js';

export const home = 'https://devanuhas.github.io/gta-vi-trophy-tracker/';
export const base = new URL(home).pathname;
export const siteName = 'GTA VI Trophy Tracker';
export const shareImage = home + 'assets/gta-vi-platinum.jpg';
export const stages = [
  ['Play through the story', t => t.category === 'Story', 'Follow the main missions through five chapters. Scan new vehicles and study animals along the way. Keep a manual save at each chapter break.', 'Story trophies', 'story'],
  ['Work toward 100%', t => t.id === 13, 'Check the 35 goals in Progress → Stats after the credits. Several targets go beyond the individual trophies, including 300 stunts, 30 race wins and 70 challenges.', '100% checklist', 'checklist'],
  ['Finish the side objectives', t => t.id !== 0 && t.id !== 13 && t.category !== 'Story', 'Return to free roam for side missions, discoveries and one-off challenges. Your remaining list starts with the easiest available objectives.', 'Remaining trophies', 'cleanup']
];
export const pages = {
  trophies: {
    path: '', label: 'Trophies', icon: 'cup',
    title: 'GTA VI Trophy Tracker – All 55 PS5 Trophies & Platinum',
    heading: 'Road to <span>Platinum</span>',
    description: 'Track all 55 GTA VI trophies on PS5. Sync a public PSN ID via PSRay, hide spoilers and choose the easiest remaining trophies for platinum.',
    section: 'How to unlock the GTA VI platinum trophy',
    paragraphs: [
      'To earn “Vice Got a Price!” in Grand Theft Auto VI, unlock all 54 other PS5 trophies. That includes 46 bronze, six silver and two gold. You can earn them all in single-player.',
      'Use Locked to see what’s left. Select a trophy for its requirements, progress counter or notes. When it unlocks on PS5, check it off here. The tracker adds platinum automatically after the final unlock.',
      'Want to avoid spoilers? Turn on Hide spoilers in Settings to keep unearned secret trophies hidden. You can reveal one at a time.'
    ]
  },
  checklist: {
    path: '100-percent-checklist/', label: '100% Checklist', icon: 'list',
    title: 'GTA VI 100% Completion Checklist – All 35 A Long Road Goals',
    heading: '100% <span>Checklist</span>',
    description: 'Track the 35 GTA VI completion goals for the A Long Road gold trophy. Check stunt, race, collectible and discovery targets against your PS5 save.',
    section: 'What counts toward 100% in GTA 6?',
    paragraphs: [
      'After the story, open Progress → Stats → 100% Completion in the game. Copy your totals here. The 35 goals cover the story, optional tasks, exploration, activities and discoveries.',
      'Some trophies unlock before the completion target. For example, Cunning Stunts needs 250 stunts, while A Long Road needs 300. The shared counter lets you keep going from 250.',
      'Each checked goal counts once in this list. Your in-game completion percentage uses different weights. Once PS5 awards A Long Road, mark the gold trophy earned.'
    ]
  },
  roadmap: {
    path: 'platinum-roadmap/', label: 'My guide', icon: 'map',
    title: 'GTA VI Platinum Guide – Easiest Remaining PS5 Trophies',
    heading: '<span>Platinum</span> Guide',
    description: 'Find your easiest remaining GTA VI trophies on PS5. Get a personal platinum roadmap based on story progress, estimated difficulty and unfinished counters.',
    section: 'Planning a GTA 6 platinum run',
    paragraphs: [
      'Your two gold trophies cover the final story mission and 100% completion. Start scanning vehicles and studying animals during the story so you have fewer discoveries left after the credits.',
      'When you reach free roam, check your totals for card sets, races and challenges. For example, winning 20 different races earns a bronze trophy. Ten more unique wins meet the 100% race target.',
      'My guide ranks the trophies you still need. Choose Easiest first for shorter, simpler objectives or Closest first to finish trophies already in progress. Adjust Story progress if the automatic chapter estimate is behind your save.'
    ]
  }
};

export function structuredData(name) {
  const page = pages[name];
  const url = home + page.path;
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title, url, description: page.description,
    inLanguage: 'en', image: shareImage,
    about: { '@type': 'VideoGame', name: 'Grand Theft Auto VI', gamePlatform: 'PlayStation 5', url: links.game },
    isPartOf: { '@type': 'WebSite', name: siteName, url: home }
  };
  if (name === 'trophies') {
    data.mainEntity = {
      '@type': 'WebApplication', name: siteName, url, operatingSystem: 'Any',
      applicationCategory: 'UtilitiesApplication', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: page.description, image: shareImage
    };
  } else {
    const labels = name === 'checklist' ? tasks.map(([, label]) => label) : stages.map(([label]) => label);
    data.mainEntity = {
      '@type': 'ItemList', numberOfItems: labels.length,
      itemListElement: labels.map((label, index) => ({ '@type': 'ListItem', position: index + 1, name: label }))
    };
    data.breadcrumb = {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: siteName, item: home },
        { '@type': 'ListItem', position: 2, name: page.label, item: url }
      ]
    };
  }
  return JSON.stringify(data).replaceAll('<','\\u003c');
}
export function reading(name) {
  const page = pages[name];
  return '<h2>' + page.section + '</h2>' +
    page.paragraphs.map(text => '<p>' + text + '</p>').join('') +
    '<p>Check off trophies manually or use <strong>Sync PSN</strong> to look up a public online ID via <a href="https://psray.net/docs/api?lang=en">PSRay</a>. Its data can lag behind PS5. Your progress stays in this browser. Use Settings to export or import a backup.</p>' +
    '<p class="sources">References · <a href="' + links.list + '">Exophase trophy list</a> · <a href="' + links.guide + '">PowerPyx roadmap</a> · <a href="' + links.checklist + '">GTABase checklist</a></p>';
}
