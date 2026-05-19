const router = require('express').Router();
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.get('/wishlist', userController.getWishlist);
router.patch('/wishlist/:productId', userController.toggleWishlist);
router.post('/avatar', upload.single('avatar'), userController.uploadAvatar);
router.get('/addresses', userController.getAddresses);
router.post('/addresses', userController.addAddress);
router.put('/addresses/:addressId', userController.updateAddress);
router.delete('/addresses/:addressId', userController.deleteAddress);

// Admin
router.get('/', restrictTo('admin'), userController.getAllUsers);
router.patch('/:id/status', restrictTo('admin'), userController.updateUserStatus);

module.exports = router;
