import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, requireRole } from '../middleware/authenticate.js';
import { me } from '../controllers/authController.js';
import { listCategories, getCategory } from '../controllers/categoryController.js';
import { listProducts, getProduct } from '../controllers/productController.js';
import { listProductReviews, featuredReviews } from '../controllers/reviewController.js';
import { getCart, saveCart, priceGuestCart } from '../controllers/cartController.js';
import { quote } from '../controllers/checkoutController.js';
import { listAddresses, createAddress, updateAddress, setDefaultAddress, deleteAddress } from '../controllers/addressController.js';
import { listMyOrders, getMyOrder, cancelMyOrder } from '../controllers/customerOrderController.js';
import { getPage, listPosts, getPost } from '../controllers/contentController.js';
import { submitContact } from '../controllers/contactController.js';
import adminRoutes from './admin.js';

const router = Router();

// The contact form is public, so it gets a strict limit per visitor.
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });

router.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() } }));

router.get('/auth/me', authenticate, me);

router.get('/categories', listCategories);
router.get('/categories/:slug', getCategory);

router.get('/products', listProducts);
router.get('/products/:slug', getProduct);
router.get('/products/:slug/reviews', listProductReviews);

router.get('/reviews/featured', featuredReviews);

router.get('/pages/:slug', getPage);
router.get('/posts', listPosts);
router.get('/posts/:slug', getPost);
router.post('/contact', contactLimiter, submitContact);

router.post('/cart/price', priceGuestCart); // guests
router.get('/cart', authenticate, getCart);
router.put('/cart', authenticate, saveCart);

router.route('/addresses').get(authenticate, listAddresses).post(authenticate, createAddress);
router.route('/addresses/:id').put(authenticate, updateAddress).delete(authenticate, deleteAddress);
router.put('/addresses/:id/default', authenticate, setDefaultAddress);

router.post('/checkout/quote', authenticate, quote);

// Customer orders (every query is limited to the logged-in customer's own orders)
router.get('/orders', authenticate, listMyOrders);
router.get('/orders/:id', authenticate, getMyOrder);
router.post('/orders/:id/cancel', authenticate, cancelMyOrder);

// Admin API: the role is read from MongoDB on every request, never from the browser.
router.use('/admin', authenticate, requireRole('admin'), adminRoutes);

export default router;