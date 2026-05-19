const router = require('express').Router();
const couponController = require('../controllers/couponController');
const { protect, restrictTo } = require('../middleware/auth');

router.post('/validate', protect, couponController.validateCoupon);

router.use(protect, restrictTo('admin'));
router.get('/', couponController.getCoupons);
router.post('/', couponController.createCoupon);
router.put('/:id', couponController.updateCoupon);
router.delete('/:id', couponController.deleteCoupon);

module.exports = router;
