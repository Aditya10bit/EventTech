const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Item = require('./models/Item');
const Order = require('./models/Order');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const importData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await Order.deleteMany(); // Warning: Order isn't imported, but good practice if it was
        await Item.deleteMany();
        await Vendor.deleteMany();
        await User.deleteMany();

        console.log('Data Cleared!');

        // Create Admin User
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const adminUser = await User.create({
            name: 'System Admin',
            email: 'admin@ems.com',
            password: hashedPassword,
            role: 'Admin',
        });

        console.log('Admin User Created');

        // Create Normal User
        const userPassword = await bcrypt.hash('user123', salt);
        const validUser = await User.create({
            name: 'John Doe',
            email: 'user@ems.com',
            password: userPassword,
            role: 'User',
        });

        console.log('Sample User Created');

        // Create Vendors
        const vendors = await Vendor.insertMany([
            { name: 'Delicious Catering', category: 'Catering', rating: 4.8, status: 'Active' },
            { name: 'SoundWave AV', category: 'Audio/Visual', rating: 4.5, status: 'Active' },
            { name: 'Grand Hall Venue', category: 'Venue', rating: 4.9, status: 'Active' },
        ]);

        console.log('Vendors Created');

        // Create Items linked to Vendors
        await Item.insertMany([
            { name: 'Buffet Lunch', description: 'Premium buffet', base_price: 500, vendor: vendors[0]._id, category: 'Catering' },
            { name: 'Projector 4K', description: 'High definition projector', base_price: 2000, vendor: vendors[1]._id, category: 'Audio/Visual' },
            { name: 'Banquet Hall A', description: 'Capacity 200', base_price: 15000, vendor: vendors[2]._id, category: 'Venue' },
        ]);

        console.log('Items Created');
        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
