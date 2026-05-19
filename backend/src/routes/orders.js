const router = require('express').Router();
const orderController = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect);

router.post('/payment-intent', orderController.createPaymentIntent);
router.post('/', orderController.createOrder);
router.get('/my', orderController.getMyOrders);
router.get('/my/:id', orderController.getOrder);
router.patch('/my/:id/cancel', orderController.cancelOrder);
router.post('/my/:id/return', orderController.requestReturn);

// Admin
router.get('/', restrictTo('admin'), orderController.getAllOrders);
router.patch('/:id/status', restrictTo('admin'), orderController.updateOrderStatus);
router.get('/admin/analytics', restrictTo('admin'), orderController.getAnalytics);

module.exports = router;
