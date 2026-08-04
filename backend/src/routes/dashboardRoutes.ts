import { Router } from 'express';
import {
  getSummary,
  getSalesTrend,
  getProductDistribution,
  getTopProducts,
  getLowStockProducts,
} from '../controllers/dashboardController';

const router = Router();

router.get('/summary', getSummary);
router.get('/sales-trend', getSalesTrend);
router.get('/product-distribution', getProductDistribution);
router.get('/top-products', getTopProducts);
router.get('/low-stock', getLowStockProducts);

export default router;
