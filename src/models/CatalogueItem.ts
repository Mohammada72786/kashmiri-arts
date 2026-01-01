import mongoose, { Document, Schema } from 'mongoose';

export interface ICatalogueItem extends Document {
    title: string;
    description: string;
    price: number;
    categoryId: mongoose.Types.ObjectId;
    images: string[];
    createdAt: Date;
    updatedAt: Date;
}

const catalogueItemSchema = new Schema<ICatalogueItem>(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price must be a positive number'],
        },
        categoryId: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            required: [true, 'Category is required'],
        },
        images: {
            type: [String],
            required: [true, 'At least one image is required'],
            validate: {
                validator: function (images: string[]) {
                    return images.length >= 1 && images.length <= 5;
                },
                message: 'Images must be between 1 and 5',
            },
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for filtering and searching
catalogueItemSchema.index({ categoryId: 1 });
catalogueItemSchema.index({ title: 'text', description: 'text' });
catalogueItemSchema.index({ createdAt: -1 });

export const CatalogueItem = mongoose.model<ICatalogueItem>('CatalogueItem', catalogueItemSchema);
