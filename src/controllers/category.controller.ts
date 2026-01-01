import { Response } from 'express';
import { Category } from '../models/Category';
import { AuthRequest } from '../middleware/auth';

export const getAllCategories = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json({ categories });
    } catch (error: any) {
        console.error('Get categories error:', error);
        res.status(500).json({ message: 'Error fetching categories' });
    }
};

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { name } = req.body;

        if (!name || !name.trim()) {
            res.status(400).json({ message: 'Category name is required' });
            return;
        }

        // Check if category already exists
        const existingCategory = await Category.findOne({ name: name.trim() });
        if (existingCategory) {
            res.status(400).json({ message: 'Category with this name already exists' });
            return;
        }

        const category = await Category.create({ name: name.trim() });
        res.status(201).json({ message: 'Category created successfully', category });
    } catch (error: any) {
        console.error('Create category error:', error);
        res.status(500).json({ message: 'Error creating category' });
    }
};

export const updateCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || !name.trim()) {
            res.status(400).json({ message: 'Category name is required' });
            return;
        }

        // Check if another category with this name exists
        const existingCategory = await Category.findOne({
            name: name.trim(),
            _id: { $ne: id }
        });
        if (existingCategory) {
            res.status(400).json({ message: 'Category with this name already exists' });
            return;
        }

        const category = await Category.findByIdAndUpdate(
            id,
            { name: name.trim() },
            { new: true, runValidators: true }
        );

        if (!category) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }

        res.json({ message: 'Category updated successfully', category });
    } catch (error: any) {
        console.error('Update category error:', error);
        res.status(500).json({ message: 'Error updating category' });
    }
};

export const deleteCategory = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            res.status(404).json({ message: 'Category not found' });
            return;
        }

        res.json({ message: 'Category deleted successfully' });
    } catch (error: any) {
        console.error('Delete category error:', error);
        res.status(500).json({ message: 'Error deleting category' });
    }
};
