const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://product-db:27017/products';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    stock: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);

const demoProducts = [
  {
    name: 'Honeycrisp Apples',
    price: 3.49,
    category: 'Apples',
    description: 'Crisp and sweet apples, ideal for snacking, lunchboxes, and baking.',
    imageUrl: '/produce/honeycrisp-apples.jpg',
    stock: 38
  },
  {
    name: 'Granny Smith Apples',
    price: 3.29,
    category: 'Apples',
    description: 'Tart green apples that hold their shape well in salads, sauces, and pies.',
    imageUrl: '/produce/granny-smith-apples.jpg',
    stock: 32
  },
  {
    name: 'Pink Lady Apples',
    price: 3.69,
    category: 'Apples',
    description: 'Balanced sweet-tart apples with a juicy bite and bright finish.',
    imageUrl: '/produce/pink-lady-apples.jpg',
    stock: 29
  },
  {
    name: 'Blueberries',
    price: 5.99,
    category: 'Berries',
    description: 'Sweet berries packed for breakfast bowls, baking, and easy snacking.',
    imageUrl: '/produce/blueberries.jpg',
    stock: 24
  },
  {
    name: 'Strawberries',
    price: 4.99,
    category: 'Berries',
    description: 'Juicy strawberries selected for desserts, parfaits, and lunchbox fruit.',
    imageUrl: '/produce/strawberries.jpg',
    stock: 26
  },
  {
    name: 'Raspberries',
    price: 5.49,
    category: 'Berries',
    description: 'Delicate raspberries with a bright flavor for yogurt, baking, and garnish.',
    imageUrl: '/produce/raspberries.jpg',
    stock: 18
  },
  {
    name: 'Blackberries',
    price: 5.59,
    category: 'Berries',
    description: 'Fresh blackberries with deep sweetness for smoothies and fruit salads.',
    imageUrl: '/produce/blackberries.jpg',
    stock: 17
  },
  {
    name: 'Navel Oranges',
    price: 4.29,
    category: 'Citrus',
    description: 'Easy-peel oranges with classic sweetness for fresh slices and juicing.',
    imageUrl: '/produce/navel-oranges.jpg',
    stock: 31
  },
  {
    name: 'Mandarins',
    price: 4.59,
    category: 'Citrus',
    description: 'Small seed-light citrus segments that are perfect for quick everyday snacking.',
    imageUrl: '/produce/mandarins.jpg',
    stock: 28
  },
  {
    name: 'Meyer Lemons',
    price: 3.89,
    category: 'Citrus',
    description: 'Fragrant lemons with a softer acidity for dressings, baking, and seafood.',
    imageUrl: '/produce/meyer-lemons.jpg',
    stock: 22
  },
  {
    name: 'Limes',
    price: 2.99,
    category: 'Citrus',
    description: 'Bright, tart limes for sparkling water, tacos, marinades, and sauces.',
    imageUrl: '/produce/limes.jpg',
    stock: 27
  },
  {
    name: 'Avocados',
    price: 6.49,
    category: 'Creamy Favorites',
    description: 'Rich avocados packed for toast, salads, grain bowls, and guacamole.',
    imageUrl: '/produce/avocados.jpg',
    stock: 21
  },
  {
    name: 'Red Grapes',
    price: 4.89,
    category: 'Grapes',
    description: 'Crisp seedless grapes for cheese boards, snacks, and chilled dessert bowls.',
    imageUrl: '/produce/red-grapes.jpg',
    stock: 25
  },
  {
    name: 'Bartlett Pears',
    price: 4.19,
    category: 'Pears',
    description: 'Soft, fragrant pears with a mellow sweetness for slicing and poaching.',
    imageUrl: '/produce/bartlett-pears.jpg',
    stock: 23
  },
  {
    name: 'Yellow Peaches',
    price: 5.29,
    category: 'Stone Fruit',
    description: 'Tender peaches with a floral aroma, great for snacking and summer desserts.',
    imageUrl: '/produce/yellow-peaches.jpg',
    stock: 20
  },
  {
    name: 'Black Plums',
    price: 4.69,
    category: 'Stone Fruit',
    description: 'Smooth-skinned plums with juicy flesh for fruit plates and baking.',
    imageUrl: '/produce/black-plums.jpg',
    stock: 18
  },
  {
    name: 'Kiwi',
    price: 3.79,
    category: 'Tropical',
    description: 'Tangy kiwis with vibrant green centers for fruit salads and smoothies.',
    imageUrl: '/produce/kiwi.jpg',
    stock: 24
  },
  {
    name: 'Mango',
    price: 5.89,
    category: 'Tropical',
    description: 'Sweet mango ready for smoothies, salsas, rice bowls, and desserts.',
    imageUrl: '/produce/mango.jpg',
    stock: 19
  },
  {
    name: 'Papaya',
    price: 6.19,
    category: 'Tropical',
    description: 'Silky papaya with mellow sweetness and a soft tropical finish.',
    imageUrl: '/produce/papaya.jpg',
    stock: 14
  },
  {
    name: 'Pomegranate',
    price: 4.99,
    category: 'Tropical',
    description: 'Ruby pomegranate for salads, yogurt bowls, and bright finishing crunch.',
    imageUrl: '/produce/pomegranate.jpg',
    stock: 16
  },
  {
    name: 'Heirloom Tomatoes',
    price: 4.79,
    category: 'Vegetables',
    description: 'Tomatoes with rich color and balanced acidity for salads and sandwiches.',
    imageUrl: '/produce/heirloom-tomatoes.jpg',
    stock: 26
  },
  {
    name: 'Cherry Tomatoes',
    price: 3.99,
    category: 'Vegetables',
    description: 'Small sweet tomatoes that work well for roasting, skewers, and lunchboxes.',
    imageUrl: '/produce/cherry-tomatoes.jpg',
    stock: 28
  },
  {
    name: 'Cucumbers',
    price: 2.49,
    category: 'Vegetables',
    description: 'Cool, crisp cucumbers suited for salads, sandwiches, and infused water.',
    imageUrl: '/produce/cucumbers.jpg',
    stock: 29
  },
  {
    name: 'Carrots',
    price: 3.39,
    category: 'Root Vegetables',
    description: 'Sweet everyday carrots for roasting, snacking, soups, and sheet-pan dinners.',
    imageUrl: '/produce/carrots.jpg',
    stock: 31
  },
  {
    name: 'Red Bell Peppers',
    price: 4.39,
    category: 'Vegetables',
    description: 'Firm peppers with a sweet bite for fajitas, salads, and tray bakes.',
    imageUrl: '/produce/red-bell-peppers.jpg',
    stock: 22
  },
  {
    name: 'Sweet Corn',
    price: 4.59,
    category: 'Vegetables',
    description: 'Golden corn selected for grilling, salads, chowders, and warm side dishes.',
    imageUrl: '/produce/sweet-corn.jpg',
    stock: 20
  },
  {
    name: 'Red Onions',
    price: 2.99,
    category: 'Aromatics',
    description: 'Sharp, colorful onions for salsas, salads, roasting, and pickling.',
    imageUrl: '/produce/red-onions.jpg',
    stock: 34
  },
  {
    name: 'Cauliflower',
    price: 4.49,
    category: 'Vegetables',
    description: 'Dense cauliflower heads for roasting, mashing, and sheet-pan suppers.',
    imageUrl: '/produce/cauliflower.jpg',
    stock: 15
  },
  {
    name: 'Eggplant',
    price: 3.89,
    category: 'Vegetables',
    description: 'Glossy eggplant for grilling, pasta bakes, curries, and hearty mains.',
    imageUrl: '/produce/eggplant.jpg',
    stock: 18
  },
  {
    name: 'Red Potatoes',
    price: 4.69,
    category: 'Root Vegetables',
    description: 'Thin-skinned potatoes that roast well and hold together in potato salads.',
    imageUrl: '/produce/red-potatoes.jpg',
    stock: 37
  }
];

const legacyDemoProductNames = [
  'Cloud Hoodie',
  'Mechanical Keyboard',
  'Noise-Canceling Headphones',
  'Smart Water Bottle',
  'Laptop Stand',
  'Travel Backpack',
  'Laptop',
  'Laptop Charger',
  'Bluetooth Speaker',
  'Computer Mouse',
  'Desk Lamp',
  'Office Chair',
  'Sun Gold Citrus',
  'Blueberry Punnet',
  'Hass Avocados',
  'Baby Spinach',
  'Butter Lettuce',
  'English Cucumbers',
  'Rainbow Carrots',
  'Broccoli Crowns',
  'Yukon Gold Potatoes'
];

async function seedProducts() {
  const operations = demoProducts.map((product) => ({
    updateOne: {
      filter: { name: product.name },
      update: { $set: product },
      upsert: true
    }
  }));

  const result = await Product.bulkWrite(operations);
  await Product.deleteMany({ name: { $in: legacyDemoProductNames } });
  const totalChanged =
    (result.upsertedCount || 0) + (result.modifiedCount || 0) + (result.matchedCount || 0);

  console.log(`Synced ${demoProducts.length} demo products (${totalChanged} records processed)`);
}

app.get('/products', async (req, res) => {
  const products = await Product.find().sort({ category: 1, name: 1 });
  res.json(products);
});

app.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

async function start() {
  try {
    await mongoose.connect(mongoUri);
    await seedProducts();
    app.listen(5002, () => console.log('Product Service running on port 5002'));
  } catch (err) {
    console.error('Failed to start product service', err);
    process.exit(1);
  }
}

start();
