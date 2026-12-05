const fs = require('fs');
let file = fs.readFileSync('src/views/HomeView.tsx', 'utf8');

file = file.replace(
  `{ id: 'food', icon: UtensilsCrossed, label: 'FOOD', color: 'bg-red-500' },`,
  `{ id: 'food', icon: UtensilsCrossed, label: t('nav.food').toUpperCase(), color: 'bg-red-500' },`
);
file = file.replace(
  `{ id: 'shop', icon: ShoppingCart, label: 'SHOP', color: 'bg-emerald-500' },`,
  `{ id: 'shop', icon: ShoppingCart, label: t('nav.shop').toUpperCase(), color: 'bg-emerald-500' },`
);
file = file.replace(
  `{ id: 'groceries', icon: ShoppingBag, label: 'GROCERIES', color: 'bg-blue-500' },`,
  `{ id: 'groceries', icon: ShoppingBag, label: t('nav.groceries').toUpperCase(), color: 'bg-blue-500' },`
);
file = file.replace(
  `{ id: 'hotels', icon: Bed, label: 'HOTELS', color: 'bg-purple-500' },`,
  `{ id: 'hotels', icon: Bed, label: t('nav.hotels').toUpperCase(), color: 'bg-purple-500' },`
);
file = file.replace(
  `{ id: 'jobs', icon: Briefcase, label: 'JOBS', color: 'bg-orange-500' },`,
  `{ id: 'jobs', icon: Briefcase, label: t('nav.jobs').toUpperCase(), color: 'bg-orange-500' },`
);
file = file.replace(
  `{ id: 'services', icon: Settings, label: 'SERVICES', color: 'bg-indigo-600' },`,
  `{ id: 'services', icon: Settings, label: t('nav.services').toUpperCase(), color: 'bg-indigo-600' },`
);
file = file.replace(
  `{ id: 'home', icon: Grid2X2, label: 'MORE', color: 'bg-slate-100 text-slate-700', isGray: true },`,
  `{ id: 'home', icon: Grid2X2, label: t('nav.more').toUpperCase(), color: 'bg-slate-100 text-slate-700', isGray: true },`
);

fs.writeFileSync('src/views/HomeView.tsx', file);
