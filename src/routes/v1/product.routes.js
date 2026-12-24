
const express = require('express');
const router = express.Router();

const productController = require('../../controllers/product.controller');
const productValidation = require('../../validations/product.validation');

const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validate = require('../../middlewares/validate.middleware');

router.use(authMiddleware);

// GET: Semua pengguna yang sudah login
router.get('/', productController.getMany);
router.get('/:id_product', productController.getOne);

// POST: Khusus Admin
router.post(
  '/',
  roleMiddleware(['admin']),
  productValidation.create,
  validate,
  productController.create
);

// PUT: Khusus Admin
router.put(
  '/:id_product',
  roleMiddleware(['admin']),
  productValidation.update,
  validate,
  productController.update
);

// DELETE: Khusus Admin
router.delete(
  '/:id_product',
  roleMiddleware(['admin']),
  productController.remove
);

module.exports = router;
