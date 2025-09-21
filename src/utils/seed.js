import mongoose from 'mongoose';
import User from '../models/User.js';
import Sweet from '../models/Sweet.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📁 Connected to MongoDB');

    // Clear existing data
    console.log('🗑️ Clearing existing data...');
    await User.deleteMany({});
    await Sweet.deleteMany({});

    // Create multiple admin users
    console.log('👤 Creating admin users...');
    const admin1 = new User({
      username: 'admin',
      email: 'admin@sweetshop.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin1.save();

    const admin2 = new User({
      username: 'superadmin',
      email: 'superadmin@sweetshop.com',
      password: 'super123',
      role: 'admin'
    });
    await admin2.save();

    // Create regular users
    console.log('👤 Creating regular users...');
    const user1 = new User({
      username: 'user',
      email: 'user@sweetshop.com',
      password: 'user123',
      role: 'user'
    });
    await user1.save();

    const user2 = new User({
      username: 'testuser',
      email: 'test@sweetshop.com',
      password: 'test123',
      role: 'user'
    });
    await user2.save();

    // Create sample sweets with working images
    console.log('🍭 Creating sample sweets...');
    const sweets = [
      {
        name: 'Dark Chocolate Truffle',
        category: 'chocolate',
        price: 12.99,
        quantity: 25,
        description: 'Rich, creamy dark chocolate truffles made with premium Belgian cocoa',
        featured: true,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1549888834-3ec93abae044?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Strawberry Gummy Bears',
        category: 'gummy',
        price: 8.50,
        quantity: 100,
        description: 'Soft, chewy gummy bears bursting with real strawberry flavor',
        featured: true,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Vanilla Birthday Cake',
        category: 'cake',
        price: 35.00,
        quantity: 5,
        description: 'Classic vanilla sponge cake with buttercream frosting and rainbow sprinkles',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Chocolate Chip Cookies',
        category: 'cookie',
        price: 6.75,
        quantity: 40,
        description: 'Fresh-baked chocolate chip cookies with crispy edges and chewy centers',
        featured: true,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Mint Chocolate Ice Cream',
        category: 'ice-cream',
        price: 9.99,
        quantity: 15,
        description: 'Cool and refreshing mint ice cream loaded with chocolate chips',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Rainbow Lollipops',
        category: 'candy',
        price: 3.25,
        quantity: 200,
        description: 'Colorful swirl lollipops with fruity flavors',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1514517604298-cf80e0fb7f1e?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Red Velvet Cupcakes',
        category: 'cake',
        price: 18.50,
        quantity: 12,
        description: 'Moist red velvet cupcakes topped with cream cheese frosting',
        featured: true,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1426869884541-df7117556757?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Peanut Butter Cookies',
        category: 'cookie',
        price: 7.25,
        quantity: 30,
        description: 'Soft and chewy peanut butter cookies with fork marks',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Cotton Candy',
        category: 'candy',
        price: 5.00,
        quantity: 50,
        description: 'Fluffy, melt-in-your-mouth cotton candy in pink and blue',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Neapolitan Ice Cream',
        category: 'ice-cream',
        price: 11.99,
        quantity: 8,
        description: 'Classic combination of vanilla, chocolate, and strawberry ice cream',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Assorted Macarons',
        category: 'other',
        price: 24.99,
        quantity: 20,
        description: 'Delicate French macarons in assorted flavors and colors',
        featured: true,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Caramel Popcorn',
        category: 'other',
        price: 4.50,
        quantity: 75,
        description: 'Crunchy popcorn coated in rich, buttery caramel',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Chocolate Fudge',
        category: 'chocolate',
        price: 15.75,
        quantity: 0, // Out of stock for testing
        description: 'Rich, creamy chocolate fudge made with premium ingredients',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Sour Gummy Worms',
        category: 'gummy',
        price: 6.99,
        quantity: 3, // Low stock for testing
        description: 'Tangy and sour gummy worms with a fruity taste',
        featured: false,
        createdBy: admin1._id,
        image: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Milk Chocolate Bar',
        category: 'chocolate',
        price: 4.99,
        quantity: 60,
        description: 'Smooth and creamy milk chocolate bar made with Swiss cocoa',
        featured: false,
        createdBy: admin2._id,
        image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&h=400&fit=crop&crop=center'
      },
      {
        name: 'Fruit Jellies',
        category: 'gummy',
        price: 7.50,
        quantity: 45,
        description: 'Colorful fruit-flavored jellies bursting with natural taste',
        featured: true,
        createdBy: admin2._id,
        image: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&h=400&fit=crop&crop=center'
      }
    ];

    await Sweet.insertMany(sweets);

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('👨‍💼 Admin 1: admin@sweetshop.com / admin123');
    console.log('👨‍💼 Admin 2: superadmin@sweetshop.com / super123');
    console.log('👤 User 1: user@sweetshop.com / user123');
    console.log('👤 User 2: test@sweetshop.com / test123');

    console.log('\n📊 Data Summary:');
    console.log(`- ${await User.countDocuments()} users created`);
    console.log(`- ${await User.countDocuments({ role: 'admin' })} admin users created`);
    console.log(`- ${await Sweet.countDocuments()} sweets created`);
    console.log(`- ${await Sweet.countDocuments({ featured: true })} featured sweets`);
    console.log(`- ${await Sweet.countDocuments({ quantity: 0 })} out of stock items`);
    console.log(`- ${await Sweet.countDocuments({ quantity: { $lte: 5 } })} low stock items`);

    // ✅ Gracefully close DB connection
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await mongoose.disconnect(); // close even on error
    process.exit(1);
  }
};

// ✅ Cross-platform check (Windows/Linux/Mac)
const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] === __filename) {
  seedData();
}

export default seedData;





// import mongoose from 'mongoose';
// import User from '../models/User.js';
// import Sweet from '../models/Sweet.js';
// import dotenv from 'dotenv';

// dotenv.config();

// const seedData = async () => {
//   try {
//     console.log('🌱 Starting database seeding...');
    
//     // Connect to MongoDB
//     await mongoose.connect(process.env.MONGODB_URI);
//     console.log('📁 Connected to MongoDB');
    
//     // Clear existing data
//     console.log('🗑️ Clearing existing data...');
//     await User.deleteMany({});
//     await Sweet.deleteMany({});
    
//     // Create multiple admin users
//     console.log('👤 Creating admin users...');
//     const admin1 = new User({
//       username: 'admin',
//       email: 'admin@sweetshop.com',
//       password: 'admin123',
//       role: 'admin'
//     });
//     await admin1.save();

//     const admin2 = new User({
//       username: 'superadmin',
//       email: 'superadmin@sweetshop.com',
//       password: 'super123',
//       role: 'admin'
//     });
//     await admin2.save();

//     // Create regular users
//     console.log('👤 Creating regular users...');
//     const user1 = new User({
//       username: 'user',
//       email: 'user@sweetshop.com',
//       password: 'user123',
//       role: 'user'
//     });
//     await user1.save();

//     const user2 = new User({
//       username: 'testuser',
//       email: 'test@sweetshop.com',
//       password: 'test123',
//       role: 'user'
//     });
//     await user2.save();

//     // Create sample sweets with working images
//     console.log('🍭 Creating sample sweets...');
//     const sweets = [
//       {
//         name: 'Dark Chocolate Truffle',
//         category: 'chocolate',
//         price: 12.99,
//         quantity: 25,
//         description: 'Rich, creamy dark chocolate truffles made with premium Belgian cocoa',
//         featured: true,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1549888834-3ec93abae044?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Strawberry Gummy Bears',
//         category: 'gummy',
//         price: 8.50,
//         quantity: 100,
//         description: 'Soft, chewy gummy bears bursting with real strawberry flavor',
//         featured: true,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1582058091505-f87a2e55a40f?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Vanilla Birthday Cake',
//         category: 'cake',
//         price: 35.00,
//         quantity: 5,
//         description: 'Classic vanilla sponge cake with buttercream frosting and rainbow sprinkles',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Chocolate Chip Cookies',
//         category: 'cookie',
//         price: 6.75,
//         quantity: 40,
//         description: 'Fresh-baked chocolate chip cookies with crispy edges and chewy centers',
//         featured: true,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Mint Chocolate Ice Cream',
//         category: 'ice-cream',
//         price: 9.99,
//         quantity: 15,
//         description: 'Cool and refreshing mint ice cream loaded with chocolate chips',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Rainbow Lollipops',
//         category: 'candy',
//         price: 3.25,
//         quantity: 200,
//         description: 'Colorful swirl lollipops with fruity flavors',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1514517604298-cf80e0fb7f1e?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Red Velvet Cupcakes',
//         category: 'cake',
//         price: 18.50,
//         quantity: 12,
//         description: 'Moist red velvet cupcakes topped with cream cheese frosting',
//         featured: true,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1426869884541-df7117556757?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Peanut Butter Cookies',
//         category: 'cookie',
//         price: 7.25,
//         quantity: 30,
//         description: 'Soft and chewy peanut butter cookies with fork marks',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Cotton Candy',
//         category: 'candy',
//         price: 5.00,
//         quantity: 50,
//         description: 'Fluffy, melt-in-your-mouth cotton candy in pink and blue',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Neapolitan Ice Cream',
//         category: 'ice-cream',
//         price: 11.99,
//         quantity: 8,
//         description: 'Classic combination of vanilla, chocolate, and strawberry ice cream',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Assorted Macarons',
//         category: 'other',
//         price: 24.99,
//         quantity: 20,
//         description: 'Delicate French macarons in assorted flavors and colors',
//         featured: true,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Caramel Popcorn',
//         category: 'other',
//         price: 4.50,
//         quantity: 75,
//         description: 'Crunchy popcorn coated in rich, buttery caramel',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Chocolate Fudge',
//         category: 'chocolate',
//         price: 15.75,
//         quantity: 0, // Out of stock for testing
//         description: 'Rich, creamy chocolate fudge made with premium ingredients',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Sour Gummy Worms',
//         category: 'gummy',
//         price: 6.99,
//         quantity: 3, // Low stock for testing
//         description: 'Tangy and sour gummy worms with a fruity taste',
//         featured: false,
//         createdBy: admin1._id,
//         image: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Milk Chocolate Bar',
//         category: 'chocolate',
//         price: 4.99,
//         quantity: 60,
//         description: 'Smooth and creamy milk chocolate bar made with Swiss cocoa',
//         featured: false,
//         createdBy: admin2._id,
//         image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400&h=400&fit=crop&crop=center'
//       },
//       {
//         name: 'Fruit Jellies',
//         category: 'gummy',
//         price: 7.50,
//         quantity: 45,
//         description: 'Colorful fruit-flavored jellies bursting with natural taste',
//         featured: true,
//         createdBy: admin2._id,
//         image: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=400&h=400&fit=crop&crop=center'
//       }
//     ];

//     await Sweet.insertMany(sweets);

//     console.log('✅ Database seeded successfully!');
//     console.log('\n📋 Login Credentials:');
//     console.log('👨‍💼 Admin 1: admin@sweetshop.com / admin123');
//     console.log('👨‍💼 Admin 2: superadmin@sweetshop.com / super123');
//     console.log('👤 User 1: user@sweetshop.com / user123');
//     console.log('👤 User 2: test@sweetshop.com / test123');
    
//     console.log('\n📊 Data Summary:');
//     console.log(`- ${await User.countDocuments()} users created`);
//     console.log(`- ${await User.countDocuments({ role: 'admin' })} admin users created`);
//     console.log(`- ${await Sweet.countDocuments()} sweets created`);
//     console.log(`- ${await Sweet.countDocuments({ featured: true })} featured sweets`);
//     console.log(`- ${await Sweet.countDocuments({ quantity: 0 })} out of stock items`);
//     console.log(`- ${await Sweet.countDocuments({ quantity: { $lte: 5 } })} low stock items`);
    
//     console.log('✅ Database seeded successfully!');

//     // Close connection gracefully
//     await mongoose.disconnect();
//     process.exit(0);




//   } catch (error) {
//     console.error('❌ Seeding failed:', error);
//     process.exit(1);
//   }
// };

// // Run the seeding function if this file is executed directly
// if (import.meta.url === `file://${process.argv[1]}`) {
//   seedData();
// }

// export default seedData;