const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

const dns = require('dns');

dotenv.config({ path: './.env' });

// Bypass ISP DNS blocks for MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '8.8.4.4']);

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected');
    
    const userEmail = 'admin@example.com';
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    
    let user = await User.findOne({ email: userEmail });
    if (!user) {
      user = new User({
        name: 'Admin',
        email: userEmail,
        password: hash,
        isAdmin: true
      });
      await user.save();
      console.log(`Created new Admin user: ${userEmail}`);
    } else {
      user.isAdmin = true;
      user.password = hash;
      await user.save();
      console.log(`User ${userEmail} is now an admin and password updated!`);
    }
    
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

makeAdmin();
