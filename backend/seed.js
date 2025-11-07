// --- Imports ---
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const csv = require('csv-parser');

// --- Config ---
// Import Mongoose models
const { Item, Interaction } = require('./index'); 

// Load environment variables
dotenv.config();

// --- Database Connection ---
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("FATAL ERROR: MONGO_URI is not defined in .env file.");
    process.exit(1);
}

// Function to seed items (movies) from u.item
async function seedItems() {
    console.log('Seeding items (movies)...');
    
    // We'll store items here to avoid duplicates
    const items = [];
    
    return new Promise((resolve, reject) => {
        fs.createReadStream(path.join(__dirname, 'u.item'))
            .pipe(csv({ 
                separator: '|', // MovieLens uses '|' as a delimiter
                headers: ['itemId', 'title'] // We only care about the first two columns
            }))
            .on('data', (row) => {
                // We only need the itemId and title for the MVP
                items.push({
                    itemId: row.itemId,
                    title: row.title
                });
            })
            .on('end', async () => {
                try {
                    // Clear the collection before inserting
                    console.log(`Deleting existing items...`);
                    await Item.deleteMany({});
                    
                    // Insert all items in one batch
                    console.log(`Inserting ${items.length} items...`);
                    await Item.insertMany(items);
                    
                    console.log('✅ Items seeded successfully.');
                    resolve();
                } catch (err) {
                    console.error('Error seeding items:', err);
                    reject(err);
                }
            })
            .on('error', (err) => {
                console.error('Error reading u.item file:', err);
                reject(err);
            });
    });
}

// Function to seed interactions (ratings) from u.data
async function seedInteractions() {
    console.log('Seeding interactions (ratings)...');
    
    const interactions = [];
    
    return new Promise((resolve, reject) => {
        fs.createReadStream(path.join(__dirname, 'u.data'))
            .pipe(csv({ 
                separator: '\t', // MovieLens uses tabs as a delimiter
                headers: ['userId', 'itemId', 'rating', 'timestamp'] // Columns in u.data
            }))
            .on('data', (row) => {
                interactions.push({
                    userId: row.userId,
                    itemId: row.itemId,
                    rating: parseInt(row.rating, 10), // Ensure rating is a number
                    timestamp: parseInt(row.timestamp, 10) // Ensure timestamp is a number
                });
                
                // Optional: Log progress for large files
                if (interactions.length % 20000 === 0) {
                    console.log(`Processed ${interactions.length} interactions...`);
                }
            })
            .on('end', async () => {
                try {
                    // Clear the collection before inserting
                    console.log(`Deleting existing interactions...`);
                    await Interaction.deleteMany({});
                    
                    // Insert all interactions in one batch
                    console.log(`Inserting ${interactions.length} interactions...`);
                    await Interaction.insertMany(interactions);
                    
                    console.log('✅ Interactions seeded successfully.');
                    resolve();
                } catch (err) {
                    console.error('Error seeding interactions:', err);
                    reject(err);
                }
            })
            .on('error', (err) => {
                console.error('Error reading u.data file:', err);
                reject(err);
            });
    });
}

// Main function to run the seeding process
async function main() {
    console.log('Connecting to MongoDB...');
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB connected.');
        
        // Run seed functions sequentially
        await seedItems();
        await seedInteractions();
        
        console.log('\n🎉 Database seeding complete! 🎉');
        
    } catch (err) {
        console.error('An error occurred during seeding:', err);
    } finally {
        // Close the database connection
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
        process.exit(0);
    }
}

// Run the main function
main();