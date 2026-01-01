import { Router } from 'express';
import {
    getAllCatalogueItems,
    getCatalogueItemById,
    createCatalogueItem,
    updateCatalogueItem,
    deleteCatalogueItem,
} from '../controllers/catalogue.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/roleCheck';

const router = Router();

router.get('/', getAllCatalogueItems);
router.get('/:id', getCatalogueItemById);
router.post('/', authenticate, requireAdmin, createCatalogueItem);
router.put('/:id', authenticate, requireAdmin, updateCatalogueItem);
router.delete('/:id', authenticate, requireAdmin, deleteCatalogueItem);

export default router;
