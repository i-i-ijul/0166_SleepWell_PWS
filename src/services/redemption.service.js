
const Redemption = require('../models/redemption.model');
const User = require('../models/user.model');
const Product = require('../models/product.model');
const sequelize = require('../config/database');

// POST: Melakukan penukaran produk
exports.create = async (id_user, id_product) => {
  return await sequelize.transaction(async (transaction) => {

    // Mengunci data pengguna
    const user = await User.findByPk(id_user, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!user) {
      throw new Error('Pengguna tidak ditemukan!');
    }

    // Mengunci data produk
    const product = await Product.findByPk(id_product, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!product) {
      throw new Error('Produk tidak ditemukan!');
    }

    // Memeriksa stok
    if (product.stock <= 0) {
      throw new Error('Stok produk habis!');
    }

    // Memeriksa kecukupan poin
    if (user.total_poin < product.points_required) {
      throw new Error('Poin kamu tidak mencukupi!');
    }

    const points_spent = product.points_required;

    // Mengurangi poin pengguna
    await user.decrement('total_poin', {
      by: points_spent,
      transaction
    });

    // Mengurangi stok produk
    await product.decrement('stock', {
      by: 1,
      transaction
    });

    // Membuat transaksi penukaran
    const redemption = await Redemption.create({
      id_user,
      id_product,
      status: 'Menunggu Diambil',
      points_spent
    }, { transaction });

    return redemption;
  });
};

// GET: Riwayat penukaran pengguna
exports.getHistory = async (id_user) => {
  const history = await Redemption.findAll({
    where: { id_user },
    include: [
      {
        model: Product,
        as: 'product'
      }
    ],
    order: [['id_transaksi', 'DESC']]
  });

  return history;
};

// GET: Seluruh transaksi untuk Admin
exports.getMany = async () => {
  const redemptions = await Redemption.findAll({
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id_user', 'nama', 'email']
      },
      {
        model: Product,
        as: 'product'
      }
    ],
    order: [['id_transaksi', 'DESC']]
  });

  return redemptions;
};

// PUT: Memperbarui status transaksi oleh Admin
exports.updateStatus = async (id_transaksi, status) => {
  return await sequelize.transaction(async (transaction) => {

    // Mengunci transaksi yang akan diperbarui
    const redemption = await Redemption.findByPk(id_transaksi, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });

    if (!redemption) {
      throw new Error('Transaksi penukaran tidak ditemukan!');
    }

    const allowedStatuses = [
      'Menunggu Diambil',
      'Selesai'
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error('Status transaksi tidak valid!');
    }

    // Status yang sama tidak memerlukan perubahan
    if (redemption.status === status) {
      return redemption;
    }

    // Status Selesai merupakan status final
    if (redemption.status === 'Selesai') {
      throw new Error(
        'Transaksi sudah selesai dan status tidak dapat diubah kembali!'
      );
    }

    // Satu-satunya transisi yang diperbolehkan
    if (
      redemption.status === 'Menunggu Diambil' &&
      status === 'Selesai'
    ) {
      await redemption.update(
        { status },
        { transaction }
      );

      return redemption;
    }

    throw new Error('Perubahan status transaksi tidak diperbolehkan!');
  });
};
