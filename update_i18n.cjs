const fs = require('fs');
let file = fs.readFileSync('src/lib/i18n.ts', 'utf8');

// Quick and dirty replace to inject more keys
file = file.replace(/('nav\.home': 'Home',)/, "$1\n    'nav.restaurants': 'Restaurants',\n    'nav.fastfood': 'Fast Food',\n    'nav.pizza': 'Pizza',");
file = file.replace(/('nav\.home': 'ቤት',)/, "$1\n    'nav.restaurants': 'ምግብ ቤቶች',\n    'nav.fastfood': 'ፈጣን ምግብ',\n    'nav.pizza': 'ፒዛ',");
file = file.replace(/('nav\.home': 'Ikhaya',)/, "$1\n    'nav.restaurants': 'Izindawo Zokudla',\n    'nav.fastfood': 'Ukudla Okusheshayo',\n    'nav.pizza': 'Pizza',");
file = file.replace(/('nav\.home': 'الرئيسية',)/, "$1\n    'nav.restaurants': 'مطاعم',\n    'nav.fastfood': 'وجبات سريعة',\n    'nav.pizza': 'بيتزا',");
file = file.replace(/('nav\.home': 'Accueil',)/, "$1\n    'nav.restaurants': 'Restaurants',\n    'nav.fastfood': 'Restauration Rapide',\n    'nav.pizza': 'Pizza',");

fs.writeFileSync('src/lib/i18n.ts', file);
