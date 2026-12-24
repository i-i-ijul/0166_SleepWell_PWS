
const ProductService = require('../services/product.service');

exports.getMany = async (req, res) => {
  try {
    const data = await ProductService.getMany();

    res.json({
      success: true,
      message: 'Data produk berhasil diambil!',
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
    const data = await ProductService.getOne(
      req.params.id_product
    );

    res.json({
      success: true,
      message: 'Detail produk berhasil diambil!',
      data
    });
  } catch (err) {
    const statusCode = err.message === 'Produk tidak ditemukan!'
      ? 404
      : 500;

    res.status(statusCode).json({
      success: false,
      message: err.message
    });
  }
};

exports.create = async (req, res) => {
  try {
    const data = await ProductService.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Produk berhasil ditambahkan!',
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
    const data = await ProductService.update(
      req.params.id_product,
      req.body
    );

    res.json({
      success: true,
      message: 'Produk berhasil diperbarui!',
      data
    });
  } catch (err) {
    const statusCode = err.message === 'Produk tidak ditemukan!'
      ? 404
      : 400;

    res.status(statusCode).json({
      success: false,
      message: err.message
    });
  }
};

exports.remove = async (req, res) => {
  try {
    const result = await ProductService.remove(
      req.params.id_product
    );

    res.json({
      success: true,
      ...result
    });
  } catch (err) {
    let statusCode = 400;

    if (err.message === 'Produk tidak ditemukan!') {
      statusCode = 404;
    }

    res.status(statusCode).json({
      success: false,
      message: err.message
    });
  }
};
