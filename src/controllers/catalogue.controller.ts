import { Response } from 'express';
import { CatalogueItem } from '../models/CatalogueItem';
import { Category } from '../models/Category';
import { AuthRequest } from '../middleware/auth';

export const getAllCatalogueItems = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const {
            page = '1',
            limit = '10',
            categoryId,
            search,
            sort = '-createdAt'
        } = req.query;

        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const skip = (pageNum - 1) * limitNum;

        // Build filter
        const filter: any = {};
        if (categoryId) {
            filter.categoryId = categoryId;
        }
        if (search) {
            filter.$text = { $search: search as string };
        }

        // Get items with pagination
        const items = await CatalogueItem.find(filter)
            .populate('categoryId', 'name')
            .sort(sort as string)
            .skip(skip)
            .limit(limitNum);

        const total = await CatalogueItem.countDocuments(filter);

        res.json({
            items,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                pages: Math.ceil(total / limitNum),
            },
        });
    } catch (error: any) {
        console.error('Get catalogue items error:', error);
        res.status(500).json({ message: 'Error fetching catalogue items' });
    }
};

export const getCatalogueItemById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const item = await CatalogueItem.findById(id).populate('categoryId', 'name');
        if (!item) {
            res.status(404).json({ message: 'Catalogue item not found' });
            return;
        }

        res.json({ item });
    } catch (error: any) {
        console.error('Get catalogue item error:', error);
        res.status(500).json({ message: 'Error fetching catalogue item' });
    }
};

export const createCatalogueItem = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { title, description, price, categoryId, images } = req.body;

        // Validation
        if (!title || !description || !price || !categoryId || !images) {
            res.status(400).json({ message: 'All fields are required' });
            return;
        }

        if (!Array.isArray(images) || images.length < 1 || images.length > 5) {
            res.status(400).json({ message: 'Images must be between 1 and 5' });
            return;
        }

        if (price < 0) {
            res.status(400).json({ message: 'Price must be a positive number' });
            return;
        }

        // Verify category exists
        const category = await Category.findById(categoryId);
        if (!category) {
            res.status(400).json({ message: 'Invalid category' });
            return;
        }

        const item = await CatalogueItem.create({
            title,
            description,
            price,
            categoryId,
            images,
        });

        const populatedItem = await CatalogueItem.findById(item._id).populate('categoryId', 'name');
        res.status(201).json({ message: 'Catalogue item created successfully', item: populatedItem });
    } catch (error: any) {
        console.error('Create catalogue item error:', error);
        res.status(500).json({ message: 'Error creating catalogue item' });
    }
};

export const updateCatalogueItem = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { title, description, price, categoryId, images } = req.body;

        // Validation
        if (images && (!Array.isArray(images) || images.length < 1 || images.length > 5)) {
            res.status(400).json({ message: 'Images must be between 1 and 5' });
            return;
        }

        if (price !== undefined && price < 0) {
            res.status(400).json({ message: 'Price must be a positive number' });
            return;
        }

        // Verify category exists if provided
        if (categoryId) {
            const category = await Category.findById(categoryId);
            if (!category) {
                res.status(400).json({ message: 'Invalid category' });
                return;
            }
        }

        const item = await CatalogueItem.findByIdAndUpdate(
            id,
            { title, description, price, categoryId, images },
            { new: true, runValidators: true }
        ).populate('categoryId', 'name');

        if (!item) {
            res.status(404).json({ message: 'Catalogue item not found' });
            return;
        }

        res.json({ message: 'Catalogue item updated successfully', item });
    } catch (error: any) {
        console.error('Update catalogue item error:', error);
        res.status(500).json({ message: 'Error updating catalogue item' });
    }
};

export const deleteCatalogueItem = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const item = await CatalogueItem.findByIdAndDelete(id);
        if (!item) {
            res.status(404).json({ message: 'Catalogue item not found' });
            return;
        }

        res.json({ message: 'Catalogue item deleted successfully' });
    } catch (error: any) {
        console.error('Delete catalogue item error:', error);
        res.status(500).json({ message: 'Error deleting catalogue item' });
    }
};
