const fs = require('fs');
let file = fs.readFileSync('src/views/HomeView.tsx', 'utf8');

file = file.replace(
  `{ name: 'Restaurants', icon: '🍽️' },`,
  `{ name: t('nav.restaurants') || 'Restaurants', icon: '🍽️' },`
);
file = file.replace(
  `{ name: 'Fast Food', icon: '🍔' },`,
  `{ name: t('nav.fastfood') || 'Fast Food', icon: '🍔' },`
);
file = file.replace(
  `{ name: 'Pizza', icon: '🍕' },`,
  `{ name: t('nav.pizza') || 'Pizza', icon: '🍕' },`
);
file = file.replace(
  `{ name: 'More', icon: '✨' },`,
  `{ name: t('nav.more') || 'More', icon: '✨' },`
);
file = file.replace(
  `{ name: 'Groceries', icon: '🛒' },`,
  `{ name: t('nav.groceries') || 'Groceries', icon: '🛒' },`
);

fs.writeFileSync('src/views/HomeView.tsx', file);
