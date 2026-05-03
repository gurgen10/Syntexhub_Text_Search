import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
    title: string;
    body: string;
    tags: string[];
    author: string;
    createdAt: Date;
    updatedAt: Date;
}

const PostSchema: Schema = new Schema({
    title: { type: String, required: true },
    body: { type: String, required: true },
    tags: [{ type: String }],
    author: { type: String, required: true },
}, {
    timestamps: true,
});

// Create text index on title and body for full-text search
PostSchema.index({ title: 'text', body: 'text' });

export default mongoose.model<IPost>('Post', PostSchema);