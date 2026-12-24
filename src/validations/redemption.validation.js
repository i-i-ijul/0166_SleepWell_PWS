
const { body } = require('express-validator');

// Validasi penukaran produk oleh User
exports.create = [
  body('id_product')
    .notEmpty().withMessage('Produk wajib dipilih')
    .isInt({ gt: 0 }).withMessage('ID produk tidak valid')
];

// Validasi perubahan status oleh Admin
exports.updateStatus = [
  body('status')
    .trim()
    .notEmpty().withMessage('Status transaksi wajib diisi')
    .isIn([
      'Menunggu Diambil',
      'Selesai'
    ]).withMessage('Status transaksi tidak valid!')
];
