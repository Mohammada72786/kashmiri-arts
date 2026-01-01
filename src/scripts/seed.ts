import { connectDatabase } from '../config/database';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { hashPassword } from '../utils/password';
import { config } from '../config/env';

const seed = async () => {
    try {
        console.log('🌱 Starting database seeding...');

        await connectDatabase();

        // Create admin user if not exists
        const adminExists = await User.findOne({ email: config.adminEmail });
        if (!adminExists) {
            const passwordHash = await hashPassword(config.adminPassword);
            await User.create({
                name: 'Admin',
                email: config.adminEmail,
                passwordHash,
                role: 'admin',
            });
            console.log('✅ Admin user created');
            console.log(`   Email: ${config.adminEmail}`);
            console.log(`   Password: ${config.adminPassword}`);
        } else {
            console.log('ℹ️  Admin user already exists');
        }

        // Create sample categories
        const categories = [
            'Pashmina Shawls',
            'Carpets & Rugs',
            'Papier-mâché',
            'Woodwork',
            'Embroidery',
            'Pottery',
        ];

        for (const categoryName of categories) {
            const exists = await Category.findOne({ name: categoryName });
            if (!exists) {
                await Category.create({ name: categoryName });
                console.log(`✅ Category created: ${categoryName}`);
            }
        }

        console.log('🎉 Database seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
};

seed();
