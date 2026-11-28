import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedInitialData } from '../utils/seedData.js';

dotenv.config();

const runSeed = async () => {
  try {
    console.log('[Seeder] Connecting to database...');
    await connectDB();
    await seedInitialData(true);
    console.log('[Seeder] Database seeding completed successfully.');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('[Seeder Error]', error);
    await disconnectDB();
    process.exit(1);
  }
};

runSeed();
