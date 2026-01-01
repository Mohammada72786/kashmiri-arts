import mongoose, { Document, Schema } from 'mongoose';

export interface ICategory extends Document {
    name: string;
    createdAt: Date;
    updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
    {
        name: {
            type: String,
            required: [true, 'Category name is required'],
            unique: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

// Index for faster name lookups
categorySchema.index({ name: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
