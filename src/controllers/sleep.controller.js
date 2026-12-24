
const SleepService = require('../services/sleep.service');

exports.getMany = async (req, res) => {
  try {
    const data = await SleepService.getMany(req.user.id_user);

    res.json({
      success: true,
      message: 'Data tidur berhasil diambil!',
      data
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

exports.getOne = async (req, res) => {
  try {
    const data = await SleepService.getOne(
      req.user.id_user,
      req.params.id_tidur
    );

    res.json({
      success: true,
      message: 'Data tidur berhasil diambil!',
      data
    });
  } catch (err) {
    res.status(404).json({
      success: false,
      message: err.message
    });
  }
};

exports.create = async (req, res) => {
  try {
    const data = await SleepService.create(
      req.user.id_user,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Catatan tidur berhasil ditambahkan!',
      data
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.update = async (req, res) => {
  try {
    const data = await SleepService.update(
      req.user.id_user,
      req.params.id_tidur,
      req.body,
    );

    res.json({
      success: true,
      message: 'Catatan tidur berhasil diperbarui!',
      data
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await SleepService.remove(
      req.user.id_user,
      req.params.id_tidur
    );

    res.json({
      success: true,
      message: 'Catatan tidur berhasil dihapus!',
      ...result
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
};
