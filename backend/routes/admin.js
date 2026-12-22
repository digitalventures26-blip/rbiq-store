import { Router } from 'express';
import { getStats } from '../controllers/admin/statsController.js';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../controllers/admin/categoryAdminController.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/admin/productAdminController.js';
import { receiveImage, uploadImage } from '../controllers/admin/uploadController.js';
import { getSettingsAdmin, updateSettingsAdmin } from '../controllers/admin/settingsAdminController.js';
import { listOrders, getOrder, updateOrderStatus, updateShipment, addOrderNote } from '../controllers/admin/orderAdminController.js';
import { listCustomers, getCustomer, setCustomerStatus } from '../controllers/admin/customerAdminController.js';
import {
  listPages, getPageAdmin, updatePage,
  listPostsAdmin, getPostAdmin, createPost, updatePost, deletePost,
  listMessages, setMessageStatus, deleteMessage,
} from '../controllers/admin/contentAdminController.js';

// Everything here is mounted behind authenticate + requireRole('admin') in routes/index.js.
const router = Router();

router.get('/stats', getStats);

router.route('/categories').get(listCategories).post(createCategory);
router.route('/categories/:id').put(updateCategory).delete(deleteCategory);

router.route('/products').get(listProducts).post(createProduct);
router.route('/products/:id').get(getProduct).put(updateProduct).delete(deleteProduct);

router.post('/uploads/image', receiveImage, uploadImage);

router.route('/settings').get(getSettingsAdmin).put(updateSettingsAdmin);

router.get('/orders', listOrders);
router.get('/orders/:id', getOrder);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/shipment', updateShipment);
router.post('/orders/:id/notes', addOrderNote);

router.get('/customers', listCustomers);
router.get('/customers/:id', getCustomer);
router.put('/customers/:id/status', setCustomerStatus);

router.get('/pages', listPages);
router.route('/pages/:slug').get(getPageAdmin).put(updatePage);

router.route('/posts').get(listPostsAdmin).post(createPost);
router.route('/posts/:id').get(getPostAdmin).put(updatePost).delete(deletePost);

router.get('/messages', listMessages);
router.route('/messages/:id').put(setMessageStatus).delete(deleteMessage);

export default router;