const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

// Fix for ECONNREFUSED in some environments
dns.setServers(['8.8.8.8', '8.8.4.4']);

dotenv.config({ path: './server/.env' });

const IMAGES = [
  'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1563170351-be82bc888bb4?auto=format&fit=crop&w=800&q=80', // New one for variety
  'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?auto=format&fit=crop&w=800&q=80',
];

async function fix() {
  try {
    console.log('Connecting to database (using Google DNS)...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    // We use a generic schema to avoid needing the full model file
    const Product = mongoose.models.Product || mongoose.model('Product', new mongoose.Schema({ image: String }));
    const pds = await Product.find({});
    
    console.log(`Found ${pds.length} products. Updating images to newer URLs...`);
    
    for (let i = 0; i < pds.length; i++) {
      const newImg = IMAGES[i % IMAGES.length];
      await Product.findByIdAndUpdate(pds[i]._id, { image: newImg });
      console.log(`Updated product ${pds[i]._id}`);
    }

    console.log('--- SUCCESS! All database products updated ---');
    process.exit(0);
  } catch (err) {
    console.error('Migration crashed:', err);
    process.exit(1);
  }
}

fix();
