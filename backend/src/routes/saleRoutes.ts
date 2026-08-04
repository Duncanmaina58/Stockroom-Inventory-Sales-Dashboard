import { Router } from 'express';
import { createSale, getSales, getSaleById, voidSale } from '../controllers/saleController';

const router = Router();

router.get('/', getSales);
router.get('/:id', getSaleById);
router.post('/', createSale);
router.delete('/:id', voidSale);

export default router;
