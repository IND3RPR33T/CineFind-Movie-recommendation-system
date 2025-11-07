// backend/backfillPosters.js

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const axios = require('axios');
const { Item } = require('./index'); // Import your Item model

dotenv.config();

const TMDB_TOKEN = process.env.TMDB_API_TOKEN;
const TMDB_API_URL = 'https://api.themoviedb.org/3';
const TMDB_IMG_URL = 'https://image.tmdb.org/t/p/w500'; // Poster base URL

if (!TMDB_TOKEN) {
    console.error("FATAL: TMDB_API_TOKEN is not defined in .env");
    process.exit(1);
}

// Small delay function to avoid hitting the API rate limit
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Function to search TMDB for a movie title
async function getPosterUrl(title) {
    // "Toy Story (1995)" -> "Toy Story"
    const cleanTitle = title.replace(/\s*\(\d{4}\)\s*$/, '');

    try {
        const response = await axios.get(`${TMDB_API_URL}/search/movie`, {
            headers: {
                'Authorization': `Bearer ${TMDB_TOKEN}`
            },
            params: {
                'query': cleanTitle
            }
        });

        if (response.data && response.data.results[0]) {
            const posterPath = response.data.results[0].poster_path;
            if (posterPath) {
                return `${TMDB_IMG_URL}${posterPath}`;
            }
        }
        return null; // No poster found
    } catch (err) {
        console.error(`Error fetching TMDB for ${title}:`, err.message);
        return null;
    }
}

// Main function to update all items
async function backfill() {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected.');

    const items = await Item.find({ imageUrl: { $exists: false } }); // Get items without an image
    console.log(`Found ${items.length} items to update.`);

    for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const posterUrl = await getPosterUrl(item.title);

        if (posterUrl) {
            item.imageUrl = posterUrl;
            await item.save();
            console.log(`(${i + 1}/${items.length}) Updated: ${item.title}`);
        } else {
            console.log(`(${i + 1}/${items.length}) Not found: ${item.title}`);
        }

        // Wait 100ms to avoid rate limiting
        await delay(100); 
    }

    console.log('🎉 Poster backfill complete! 🎉');
    await mongoose.connection.close();
}

backfill().catch(console.error);