import { Router } from 'express';
import {
    getCatalogueOrders,
    getAllUsers,
    getUserOrders,
} from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/roleCheck';

const router = Router();

router.get('/catalogue/:id/orders', authenticate, requireAdmin, getCatalogueOrders);
router.get('/users', authenticate, requireAdmin, getAllUsers);
router.get('/users/:id/orders', authenticate, requireAdmin, getUserOrders);

export default router;
