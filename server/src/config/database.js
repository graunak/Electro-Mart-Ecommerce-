import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '../../data');

const defaultProducts = [
  {
    id: '1',
    name: 'Premium Wireless Headphones',
    category: 'Audio',
    price: 1999,
    originalPrice: 3499,
    rating: 4.5,
    ratingCount: 2847,
    description: 'Experience immersive sound with active noise cancellation, 30-hour battery life, and ultra-comfortable memory foam ear cushions. Premium drivers deliver studio-quality audio for music lovers and professionals.',
    image: '/Images/main2_b66dce6b-710d-49cb-9d1c-2bc8c9c0ab15_600x.webp',
    images: [
      '/Images/main2_b66dce6b-710d-49cb-9d1c-2bc8c9c0ab15_600x.webp',
      '/Images/R425-FI_Black03_800x.webp',
      '/Images/R425-FI_Black05_800x.webp',
      '/Images/R425-FI_Black06_800x.webp'
    ]
  },
  {
    id: '2',
    name: 'Smart Watch Pro',
    category: 'Wearables',
    price: 2499,
    originalPrice: 4999,
    rating: 4.3,
    ratingCount: 1923,
    description: 'Stay connected with this feature-packed smartwatch. Includes heart rate monitoring, GPS tracking, 7-day battery life, and 100+ watch faces. Water-resistant up to 50 meters.',
    image: '/Images/-original-imah4eddxhvzpxhc.webp',
    images: [
      '/Images/-original-imah4eddxhvzpxhc.webp',
      '/Images/-original-imah6efgvkk9vrtt.webp',
      '/Images/-original-imah4edddxppwyuj.webp',
      '/Images/-original-imah4edd9ugn4ejz.webp'
    ]
  },
  {
    id: '3',
    name: 'Portable Bluetooth Speaker',
    category: 'Audio',
    price: 1499,
    originalPrice: 2999,
    rating: 4.6,
    ratingCount: 3412,
    description: 'Powerful 360° sound in a compact design. IPX7 waterproof, 20-hour playtime, and deep bass technology. Perfect for outdoor adventures and home use.',
    image: '/Images/-original-imahfntyygufcykj.webp',
    images: [
      '/Images/-original-imahfntyygufcykj.webp',
      '/Images/-original-imahfcyuawxdzhq6.webp',
      '/Images/-original-imahfntytsmzuyhu.webp',
      '/Images/-original-imahfcyu5ynmzkeq.webp'
    ]
  },
  {
    id: '4',
    name: 'Power Bank 20000mAh',
    category: 'Accessories',
    price: 999,
    originalPrice: 1999,
    rating: 4.4,
    ratingCount: 5621,
    description: 'Ultra-slim 20000mAh power bank with fast charging support. Dual USB-C and USB-A ports, LED battery indicator, and airline-safe design. Charges your phone up to 5 times.',
    image: '/Images/-original-imahgx9y3zhkvt72.webp',
    images: [
      '/Images/-original-imahgx9y3zhkvt72.webp',
      '/Images/-original-imahgx9yfb4tastb.webp',
      '/Images/-original-imahgx9yhrbhduhp.webp',
      '/Images/-original-imahgx9yy3kyaafa.webp'
    ]
  },
  {
    id: '5',
    name: 'True Wireless Earbuds',
    category: 'Audio',
    price: 1299,
    originalPrice: 2499,
    rating: 4.2,
    ratingCount: 4156,
    description: 'Crystal-clear audio with active noise cancellation. Ergonomic design for all-day comfort, touch controls, and 8-hour battery life with 24 hours total from the charging case.',
    image: '/Images/black-earbuds-with-premium-quality-sound-hectic-original-imahdbptpvnn2hyy.webp',
    images: [
      '/Images/black-earbuds-with-premium-quality-sound-hectic-original-imahdbptpvnn2hyy.webp',
      '/Images/black-earbuds-with-premium-quality-sound-hectic-original-imahdbptmrc6tzts.webp',
      '/Images/black-earbuds-with-premium-quality-sound-hectic-original-imahdmngesyyrv5r.webp',
      '/Images/black-earbuds-with-premium-quality-sound-hectic-original-imahdmngnrhuxsss.webp'
    ]
  },
  {
    id: '6',
    name: 'USB-C Hub 7-in-1',
    category: 'Accessories',
    price: 1799,
    originalPrice: 3299,
    rating: 4.7,
    ratingCount: 1287,
    description: 'Expand your laptop connectivity with HDMI 4K, USB 3.0 ports, SD/microSD card reader, USB-C PD charging, and Ethernet port. Sleek aluminum design with plug-and-play support.',
    image: '/Images/-original-imah7c42ytt6qdf8.webp',
    images: [
      '/Images/-original-imah7c42ytt6qdf8.webp',
      '/Images/-original-imah7c42jfyjmrzc.webp',
      '/Images/-original-imah7c42cbkvuf3h.webp',
      '/Images/-original-imah7c42pcedbtha.webp'
    ]
  },
  {
    id: '7',
    name: 'Mobile Skin Wrap',
    category: 'Peripherals',
    price: 199,
    originalPrice: 499,
    rating: 4.8,
    ratingCount: 892,
    description: 'Stylish and durable mobile skin wrap that enhances your phones look while protecting it from scratches and daily wear. Easy to apply, residue-free removal, and precision cut for a perfect fit.',
    image: '/Images/iphone12-apple-367-wrap-craft-original-imag2eqnywyhe8gn.webp',
    images: [
      '/Images/iphone12-apple-367-wrap-craft-original-imag2eqnywyhe8gn.webp',
      '/Images/77-oneplus-nord-ce-2-lite-5g-yes-wrap-craft-original-imagrwhursfyzbv5.webp',
      '/Images/realme-c53-d-111-yes-wrap-craft-original-imagrvehe4tqpzsg.webp',
      '/Images/realme-c53-d-111-yes-wrap-craft-original-imagrvehsy99uynb.webp'
    ]
  },
  {
    id: '8',
    name: 'Marshall Speaker',
    category: 'Speakers',
    price: 3599,
    originalPrice: 6999,
    rating: 4.1,
    ratingCount: 2034,
    description: 'Premium Bluetooth speaker delivering powerful sound with deep bass and crisp highs. Features iconic Marshall design, long-lasting battery, and seamless wireless connectivity for an immersive music experience.',
    image: '/Images/-original-imahfcphtjbnrptx.webp',
    images: [
      '/Images/-original-imahfcphtjbnrptx.webp',
      '/Images/-original-imahfcphfryhkdte.webp',
      '/Images/-original-imahfcphyhyfynau.webp',
      '/Images/-original-imahfcphfymffaf2.webp'
    ]
  }
];

const importUsersFromJSON = async () => {
  const usersFile = path.join(dataDir, 'users.json');
  if (!fs.existsSync(usersFile)) return;

  const fileData = fs.readFileSync(usersFile, 'utf-8');
  const jsonUsers = JSON.parse(fileData);

  for (const user of jsonUsers) {
    const existingUser = await User.findOne({ email: user.email });
    if (!existingUser) {
      await User.create({
        name: user.name,
        email: user.email,
        password: user.password,
        phone: user.phone || '',
        role: user.role || 'user'
      });
    }
  }
};

const seedDatabase = async () => {
  const productCount = await Product.countDocuments();

  if (productCount === 0) {
    await Product.insertMany(defaultProducts);
  } else {
    const productsWithoutId = await Product.find({ id: { $exists: false } });

    if (productsWithoutId.length > 0) {
      await Product.deleteMany({ id: { $exists: false } });
      await Product.insertMany(defaultProducts);
    }
  }

  await importUsersFromJSON();

  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount === 0) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      name: 'Admin',
      email: 'admin@electromart.com',
      password: hashedPassword,
      phone: '1234567890',
      role: 'admin'
    });
  }
};

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/electro-mart';

  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 10000
  });

  await seedDatabase();
};

export default connectDB;

