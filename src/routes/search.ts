import express from 'express';
import { searchPosts } from '../controllers/searchController';

const router = express.Router();

// GET /search?q=searchterm&tags=tag1,tag2&author=authorname&limit=10&skip=0
router.get('/search', searchPosts);

export default router;