
const express = require('express');
const router = express.Router();

const redemptionController = require('../../controllers/redemption.controller');
const redemptionValidation = require('../../validations/redemption.validation');

const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validate = require('../../middlewares/validate.middleware');

router.use(authMiddleware);

// USER: Melakukan penukaran produk
router.post(
  '/',
  roleMiddleware(['user']),
  redemptionValidation.create,
  validate,
  redemptionController.create
);

// USER: Melihat riwayat penukaran miliknya sendiri
router.get(
  '/history',
  roleMiddleware(['user']),
  redemptionController.getHistory
);

// ADMIN: Melihat seluruh transaksi
router.get(
  '/',
  roleMiddleware(['admin']),
  redemptionController.getMany
);

// ADMIN: Mengubah status transaksi
router.put(
  '/:id_transaksi/status',
  roleMiddleware(['admin']),
  redemptionValidation.updateStatus,
  validate,
  redemptionController.updateStatus
);

module.exports = router;
