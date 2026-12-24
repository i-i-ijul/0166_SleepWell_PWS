
const RedemptionService = require('../services/redemption.service');

exports.create = async (req, res) => {
  try {
    const data = await RedemptionService.create(
      req.user.id_user,
      req.body.id_product
    );

    res.status(201).json({
      success: true,
      message: 'Penukaran produk berhasil!',
      data
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const data = await RedemptionService.getHistory(
      req.user.id_user
    );

    res.json({
      success: true,
      message: 'Riwayat penukaran berhasil diambil!',
      data
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.getMany = async (req, res) => {
  try {
    const data = await RedemptionService.getMany();

    res.json({
      success: true,
      message: 'Data transaksi berhasil diambil!',
      data
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const data = await RedemptionService.updateStatus(
      req.params.id_transaksi,
      req.body.status
    );

    res.json({
      success: true,
      message: 'Status transaksi berhasil diperbarui!',
      data
    });
  } catch (err) {
    const statusCode =
      err.message === 'Transaksi penukaran tidak ditemukan!'
        ? 404
        : 400;

    res.status(statusCode).json({
      success: false,
      message: err.message
    });
  }
};
