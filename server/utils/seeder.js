import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import Category from '../models/Category.model.js';
import Product from '../models/Product.model.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'AdminPassword123!',
    role: 'admin',
    phone: '+1234567890',
    address: {
      street: '100 Admin Blvd',
      city: 'Tech City',
      state: 'CA',
      postalCode: '90001',
      country: 'United States',
    },
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'UserPassword123!',
    role: 'user',
    phone: '+1987654321',
    address: {
      street: '456 Customer Ave',
      city: 'Market Town',
      state: 'NY',
      postalCode: '10001',
      country: 'United States',
    },
  },
];

const categories = [
  {
    name: 'Electronics',
    description: 'Smartphones, laptops, headphones, and modern tech gadgets.',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Fashion',
    description: 'Trending clothing, streetwear, formal wear, and accessories.',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Home & Living',
    description: 'Modern furniture, interior decor, smart lighting, and kitchen appliances.',
    image: 'https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=600&auto=format&fit=crop&q=80',
  },
  {
    name: 'Sports & Outdoors',
    description: 'Fitness gear, outdoor equipment, athletic wear, and footwear.',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=80',
  },
];

const sampleProducts = (categoryMap) => [
  {
    name: 'Aura Studio Wireless Noise-Cancelling Headphones',
    description: 'Premium over-ear wireless headphones with active noise cancellation, 40-hour battery life, and spatial audio support for an immersive acoustic experience.',
    price: 299.99,
    discountPrice: 249.99,
    category: categoryMap['Electronics'],
    brand: 'AuraSound',
    stock: 25,
    ratings: 4.8,
    numReviews: 32,
    isFeatured: true,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        alt: 'Aura Studio Wireless Headphones in Midnight Black',
      },
      {
        url: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
        alt: 'Aura Studio Headphones Side Profile',
      },
    ],
  },
  {
    name: 'UltraVision Pro 4K Smart OLED Display 27"',
    description: 'Next-generation 27-inch 4K OLED monitor with 144Hz refresh rate, HDR1000, 99% DCI-P3 color accuracy, and Thunderbolt 4 single-cable connectivity.',
    price: 699.99,
    discountPrice: 649.99,
    category: categoryMap['Electronics'],
    brand: 'UltraVision',
    stock: 14,
    ratings: 4.9,
    numReviews: 18,
    isFeatured: true,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
        alt: 'UltraVision Pro 4K Monitor',
      },
    ],
  },
  {
    name: 'LumbarFit Ergonomic Mesh Office Chair',
    description: 'Engineered for all-day comfort with 3D dynamic lumbar support, breathable Italian mesh, 4D adjustable armrests, and synchronous tilt mechanism.',
    price: 349.0,
    discountPrice: 299.0,
    category: categoryMap['Home & Living'],
    brand: 'ErgoDesign',
    stock: 18,
    ratings: 4.7,
    numReviews: 45,
    isFeatured: true,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1580481077197-0b1a201b2a95?w=800&auto=format&fit=crop&q=80',
        alt: 'Ergonomic Desk Chair',
      },
    ],
  },
  {
    name: 'Nordic Minimalist Ceramic Pour-Over Coffee Set',
    description: 'Handcrafted stoneware dripper with double-walled glass server and precision gooseneck kettle for artisan coffee brewing at home.',
    price: 79.99,
    discountPrice: 0,
    category: categoryMap['Home & Living'],
    brand: 'NordicCraft',
    stock: 40,
    ratings: 4.6,
    numReviews: 19,
    isFeatured: false,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
        alt: 'Ceramic Pour Over Coffee Set',
      },
    ],
  },
  {
    name: 'All-Weather Waterproof Trail Running Shoes',
    description: 'GORE-TEX lined technical trail running footwear with Vibram Megagrip lugged outsoles and responsive dual-density foam cushioning.',
    price: 159.99,
    discountPrice: 139.99,
    category: categoryMap['Sports & Outdoors'],
    brand: 'ApexPeak',
    stock: 30,
    ratings: 4.7,
    numReviews: 24,
    isFeatured: true,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
        alt: 'Red Trail Running Shoes',
      },
    ],
  },
  {
    name: 'Precision Heavy Stainless Steel Chronograph Watch',
    description: 'Automatic mechanical chronograph with sapphire crystal lens, surgical grade 316L stainless steel case, and 100m water resistance.',
    price: 450.0,
    discountPrice: 395.0,
    category: categoryMap['Fashion'],
    brand: 'Kronos',
    stock: 12,
    ratings: 4.9,
    numReviews: 50,
    isFeatured: true,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        alt: 'Luxury Chronograph Watch',
      },
    ],
  },
  {
    name: 'Organic Heavyweight French Terry Cotton Hoodie',
    description: '450 GSM custom milled organic cotton hoodie with double-layered hood, ribbed side gussets, and vintage pigment wash.',
    price: 110.0,
    discountPrice: 89.99,
    category: categoryMap['Fashion'],
    brand: 'Vanguard Basics',
    stock: 55,
    ratings: 4.5,
    numReviews: 15,
    isFeatured: false,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80',
        alt: 'Heavyweight Cotton Hoodie',
      },
    ],
  },
  {
    name: 'Compact Insulated Stainless Steel 32oz Flask',
    description: 'Double-walled vacuum insulated flask keeping beverages iced for 24 hours or piping hot for 12 hours. BPA-free leakproof chug cap.',
    price: 38.0,
    discountPrice: 0,
    category: categoryMap['Sports & Outdoors'],
    brand: 'HydroCore',
    stock: 80,
    ratings: 4.8,
    numReviews: 62,
    isFeatured: false,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
        alt: 'Insulated Water Flask',
      },
    ],
  },
];

const importData = async () => {
  try {
    await connectDB();

    // Drop collections entirely to clear stale indexes
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name);
    for (const name of ['users', 'categories', 'products', 'carts', 'orders', 'reviews']) {
      if (collectionNames.includes(name)) {
        await mongoose.connection.db.dropCollection(name);
      }
    }
    console.log('🗑️  Old collections dropped.');

    // 1. Create users (uses .create() to trigger pre-save password hashing)
    for (const user of users) {
      await User.create(user);
    }
    console.log(`✅ ${users.length} Users created.`);

    // 2. Create categories one-by-one (triggers pre-save slug generation)
    const categoryMap = {};
    for (const cat of categories) {
      const created = await Category.create(cat);
      categoryMap[created.name] = created._id;
    }
    console.log(`✅ ${categories.length} Categories created.`);

    // 3. Create products one-by-one (triggers pre-save slug generation)
    const productsData = sampleProducts(categoryMap);
    for (const prod of productsData) {
      await Product.create(prod);
    }
    console.log(`✅ ${productsData.length} Products created.`);

    console.log('\n🎉 Seed data imported successfully!');
    console.log('Admin Login: admin@example.com / AdminPassword123!');
    console.log('User Login:  john@example.com / UserPassword123!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error importing data: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();

    console.log('✅ All data destroyed successfully!');
    process.exit();
  } catch (error) {
    console.error(`❌ Error destroying data: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
