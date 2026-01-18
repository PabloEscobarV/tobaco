require('dotenv').config();
const { sequelize, HookahBar } = require('./src/models');

const bars = [
  {
    name: 'Smoke Lounge',
    address: 'вул. Хрещатик, 1, Київ',
    flavors: [
      { name: 'М\'ята', brand: 'Darkside', inStock: true },
      { name: 'Апельсин', brand: 'Tangiers', inStock: true },
      { name: 'Ягода', brand: 'Adalya', inStock: true },
      { name: 'Виноград', brand: 'Darkside', inStock: true },
      { name: 'Маракуя', brand: 'Tangiers', inStock: true },
      { name: 'Персик', brand: 'Adalya', inStock: true },
      { name: 'Вишня', brand: 'Darkside', inStock: false },
    ]
  },
  {
    name: 'Cloud Nine',
    address: 'вул. Велика Васильківська, 15, Київ',
    flavors: [
      { name: 'Лимон', brand: 'Tangiers', inStock: true },
      { name: 'Манго', brand: 'Adalya', inStock: true },
      { name: 'Полуниця', brand: 'Darkside', inStock: true },
      { name: 'Кавун', brand: 'Tangiers', inStock: true },
      { name: 'Диня', brand: 'Adalya', inStock: true },
    ]
  },
  {
    name: 'Shisha House',
    address: 'вул. Саксаганського, 25, Київ',
    flavors: [
      { name: 'Яблуко', brand: 'Darkside', inStock: true },
      { name: 'Грейпфрут', brand: 'Tangiers', inStock: true },
      { name: 'Чорниця', brand: 'Adalya', inStock: true },
      { name: 'Кокос', brand: 'Darkside', inStock: true },
      { name: 'Ананас', brand: 'Tangiers', inStock: true },
    ]
  }
];

async function seedDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    // Sync database (create tables) - sync in proper order
    await sequelize.sync({ force: true, alter: false }); // force: true will drop existing tables
    console.log('Database synced');

    // Insert new bars
    await HookahBar.bulkCreate(bars);
    console.log('Seeded database with', bars.length, 'bars');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
