import mongoose, { Document, Schema } from 'mongoose';

export type OrderStatus = 'pending' | 'shipped' | 'canceled' | 'returned' | 'delivered' | 'refunded';

export interface IOrder extends Document {
    userId: mongoose.Types.ObjectId;
    catalogueItemId: mongoose.Types.ObjectId;
    customerName: string;
    contactNumber: string;
    email: string;
    address: string;
    size: string;
    status: OrderStatus;
    createdAt: Date;
    updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required'],
        },
        catalogueItemId: {
            type: Schema.Types.ObjectId,
            ref: 'CatalogueItem',
            required: [true, 'Catalogue item ID is required'],
        },
        customerName: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
        },
        contactNumber: {
            type: String,
            required: [true, 'Contact number is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true,
        },
        size: {
            type: String,
            required: [true, 'Size is required'],
            trim: true,
        },
        status: {
            type: String,
            enum: ['pending', 'shipped', 'canceled', 'returned', 'delivered', 'refunded'],
            default: 'pending',
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for filtering
orderSchema.index({ userId: 1 });
orderSchema.index({ catalogueItemId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
