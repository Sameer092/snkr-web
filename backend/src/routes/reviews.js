const router = require('express').Router();
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/product/:productId', reviewController.getProductReviews);
router.post('/', protect, upload.array('images', 3), reviewController.createReview);
router.patch('/:id/helpful', protect, reviewController.voteHelpful);
router.delete('/:id', protect, reviewController.deleteReview);

module.exports = router;
