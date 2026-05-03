import { Request, Response } from 'express';
import Post, { IPost } from '../models/Post';

export const searchPosts = async (req: Request, res: Response) => {
    try {
        const { q, tags, author, limit = 10, skip = 0 } = req.query;

        // Build search query
        let searchQuery: any = {};

        // Full-text search using $text operator
        if (q && typeof q === 'string') {
            searchQuery.$text = { $search: q };
        }

        // Add filters
        if (tags && typeof tags === 'string') {
            const tagsArray = tags.split(',').map(tag => tag.trim());
            searchQuery.tags = { $in: tagsArray };
        }

        if (author && typeof author === 'string') {
            searchQuery.author = author;
        }

        // Build aggregation pipeline for search with relevance scoring
        const pipeline: any[] = [];

        if (q && typeof q === 'string') {
            // Use $text search with score
            pipeline.push({
                $match: {
                    $text: { $search: q },
                    ...searchQuery
                }
            });

            // Add score field
            pipeline.push({
                $addFields: {
                    score: { $meta: 'textScore' }
                }
            });

            // Sort by score (relevance)
            pipeline.push({
                $sort: { score: -1 }
            });
        } else {
            // If no search query, just match filters
            pipeline.push({
                $match: searchQuery
            });

            // Sort by creation date if no search
            pipeline.push({
                $sort: { createdAt: -1 }
            });
        }

        // Pagination
        pipeline.push({
            $skip: parseInt(skip as string) || 0
        });

        pipeline.push({
            $limit: parseInt(limit as string) || 10
        });

        const posts = await Post.aggregate(pipeline);

        // Get total count for pagination
        const totalQuery = { ...searchQuery };
        if (q && typeof q === 'string') {
            totalQuery.$text = { $search: q };
        }
        const total = await Post.countDocuments(totalQuery);

        res.json({
            success: true,
            data: posts,
            pagination: {
                total,
                limit: parseInt(limit as string) || 10,
                skip: parseInt(skip as string) || 0,
                hasMore: (parseInt(skip as string) || 0) + posts.length < total
            }
        });

    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
};