import express from 'express';
import mongoose from 'mongoose';
import searchRoutes from './routes/search';
import './models/Post'; // Ensure model is registered

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/syntexhub';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/', searchRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        // Ensure indexes are created
        try {
            await mongoose.connection.db.collection('posts').createIndex({ title: 'text', body: 'text' });
            console.log('Text index created on posts collection');
        } catch (indexError) {
            console.log('Index creation skipped (may already exist):', indexError.message);
        }

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    });

export default app;