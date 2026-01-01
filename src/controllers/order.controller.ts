import { Response } from 'express';
import { Order } from '../models/Order';
import { CatalogueItem } from '../models/CatalogueItem';
import { AuthRequest } from '../middleware/auth';

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { catalogueItemId, customerName, contactNumber, email, address, size } = req.body;

        // Validation
        if (!catalogueItemId || !customerName || !contactNumber || !email || !address || !size) {
            res.status(400).json({ message: 'All fields are required' });
            return;
        }

        // Verify catalogue item exists
        const catalogueItem = await CatalogueItem.findById(catalogueItemId);
        if (!catalogueItem) {
            res.status(400).json({ message: 'Invalid catalogue item' });
            return;
        }

        // Create order with authenticated user's ID
        const order = await Order.create({
            userId: req.user!.userId,
            catalogueItemId,
            customerName,
            contactNumber,
            email,
            address,
            size,
            status: 'pending',
        });

        const populatedOrder = await Order.findById(order._id)
            .populate('catalogueItemId', 'title price images')
            .populate('userId', 'name email');

        res.status(201).json({ message: 'Order created successfully', order: populatedOrder });
    } catch (error: any) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Error creating order' });
    }
};

export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { page = '1', limit = '10' } = req.query;

        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const skip = (pageNum - 1) * limitNum;

        const orders = await Order.find({ userId: req.user!.userId })
            .populate('catalogueItemId', 'title price images')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Order.countDocuments({ userId: req.user!.userId });

        res.json({
            orders,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error: any) {
        console.error('Get my orders error:', error);
        res.status(500).json({ message: 'Error fetching orders' });
    }
};

export const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { page = '1', limit = '10', status, userId, catalogueItemId } = req.query;

        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const skip = (pageNum - 1) * limitNum;

        // Build filter
        const filter: any = {};
        if (status) filter.status = status;
        if (userId) filter.userId = userId;
        if (catalogueItemId) filter.catalogueItemId = catalogueItemId;

        const orders = await Order.find(filter)
            .populate('catalogueItemId', 'title price images')
            .populate('userId', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const total = await Order.countDocuments(filter);

        res.json({
            orders,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error: any) {
        console.error('Get all orders error:', error);
        res.status(500).json({ message: 'Error fetching orders' });
    }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const validStatuses = ['pending', 'shipped', 'canceled', 'returned', 'delivered', 'refunded'];
        if (!status || !validStatuses.includes(status)) {
            res.status(400).json({ message: 'Invalid status' });
            return;
        }

        const order = await Order.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        )
            .populate('catalogueItemId', 'title price images')
            .populate('userId', 'name email');

        if (!order) {
            res.status(404).json({ message: 'Order not found' });
            return;
        }

        res.json({ message: 'Order status updated successfully', order });
    } catch (error: any) {
        console.error('Update order status error:', error);
        res.status(500).json({ message: 'Error updating order status' });
    }
};
