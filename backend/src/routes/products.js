const router = require('express').Router();
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/new-arrivals', productController.getNewArrivals);
router.get('/best-sellers', productController.getBestSellers);
router.get('/search/suggestions', productController.searchSuggestions);
router.get('/:slug', productController.getProduct);
router.get('/:slug/related', productController.getRelatedProducts);

// Admin routes
router.use(protect, restrictTo('admin'));
router.post('/', upload.array('images', 10), productController.createProduct);
router.put('/:id', upload.array('images', 10), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.delete('/:id/images/:imageId', productController.deleteProductImage);

module.exports = router;
