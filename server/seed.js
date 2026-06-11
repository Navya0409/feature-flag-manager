import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });
import { User } from './models/User.js';
import { FeatureFlag } from './models/FeatureFlag.js';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/feature-flag-manager');
    console.log('✓ Connected to MongoDB');
  } catch (error) {
    console.error('✗ Connection failed:', error.message);
    process.exit(1);
  }
};

const seed = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await FeatureFlag.deleteMany({});

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: 'admin',
    });
    console.log('✓ Created admin user (admin@example.com / admin123)');

    // Create developer user
    const devPassword = await bcrypt.hash('dev123', 10);
    await User.create({ name: 'Dev User', email: 'developer@example.com', passwordHash: devPassword, role: 'developer' });
    console.log('✓ Created developer user (developer@example.com / dev123)');

    // Create viewer user
    const viewerPassword = await bcrypt.hash('viewer123', 10);
    await User.create({ name: 'Viewer User', email: 'viewer@example.com', passwordHash: viewerPassword, role: 'viewer' });
    console.log('✓ Created viewer user (viewer@example.com / viewer123)');

    // Create sample flags
    const flagData = [
      {
        key: 'dark-mode-v2',
        name: 'Dark Mode v2',
        description: 'Enable dark theme for user interface',
        enabled: false,
        environment: 'production',
        tags: ['ui', 'theme'],
        createdBy: admin._id,
        updatedBy: admin._id,
        targetingRules: [{ type: 'percentage', value: 25 }],
      },
      {
        key: 'new-dashboard',
        name: 'New Dashboard',
        description: 'Rollout of redesigned dashboard',
        enabled: true,
        environment: 'staging',
        tags: ['dashboard', 'ui'],
        createdBy: admin._id,
        updatedBy: admin._id,
        targetingRules: [
          {
            type: 'userIds',
            value: ['user1', 'user2', 'user3'],
          },
        ],
      },
      {
        key: 'advanced-analytics',
        name: 'Advanced Analytics',
        description: 'New analytics engine with ML insights',
        enabled: false,
        environment: 'development',
        tags: ['analytics'],
        createdBy: admin._id,
        updatedBy: admin._id,
        targetingRules: [],
      },
      {
        key: 'two-factor-auth',
        name: 'Two-Factor Authentication',
        description: 'Enable 2FA for account security',
        enabled: true,
        environment: 'production',
        tags: ['security', 'auth'],
        createdBy: admin._id,
        updatedBy: admin._id,
        targetingRules: [{ type: 'percentage', value: 50 }],
      },
      {
        key: 'api-v2-legacy-support',
        name: 'API v2 Legacy Support',
        description: 'Maintain backward compatibility with API v2',
        enabled: true,
        environment: 'production',
        tags: ['api', 'legacy'],
        createdBy: admin._id,
        updatedBy: admin._id,
        targetingRules: [],
      },
    ];

    await FeatureFlag.insertMany(flagData);
    console.log('✓ Created 5 sample feature flags');

    console.log('\n✓ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Seed failed:', error.message);
    process.exit(1);
  }
};

await connectDB();
await seed();