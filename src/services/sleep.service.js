
const Sleep = require('../models/sleep.model');
const User = require('../models/user.model');
const sequelize = require('../config/database');

// Helper: menghitung durasi dan menentukan kategori tidur
const calculateSleep = (bedtime, wake_time) => {
  const start = new Date(bedtime);
  const end = new Date(wake_time);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    throw new Error('Format waktu tidur tidak valid!');
  }

  if (end <= start) {
    throw new Error('Waktu bangun harus setelah waktu tidur!');
  }

  const duration_minutes = Math.floor(
    (end.getTime() - start.getTime()) / 60000
  );

  let sleep_category;
  let points_earned = 0;
  let is_warning = false;

  if (duration_minutes < 420) {
    sleep_category = 'Kurang';
    is_warning = true;
  } else if (duration_minutes <= 540) {
    sleep_category = 'Ideal';
    points_earned = 20;
  } else {
    sleep_category = 'Berlebih';
    is_warning = true;
  }

  return {
    duration_minutes,
    sleep_category,
    is_warning,
    points_earned
  };
};

// GET: mengambil seluruh catatan tidur pengguna
exports.getMany = async (id_user) => {
  const sleeps = await Sleep.findAll({
    where: { id_user },
    order: [['sleep_date', 'DESC']]
  });

  return sleeps;
};

// GET: mengambil satu catatan tidur
exports.getOne = async (id_user, id_tidur) => {
  const sleep = await Sleep.findOne({
    where: {
      id_tidur,
      id_user
    }
  });

  if (!sleep) {
    throw new Error('Catatan tidur tidak ditemukan!');
  }

  return sleep;
};

// POST: membuat catatan tidur
exports.create = async (id_user, data) => {
  return await sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(id_user, {
      transaction
    });

    if (!user) {
      throw new Error('Pengguna tidak ditemukan!');
    }

    // Validasi satu catatan tidur per tanggal
    const existingSleep = await Sleep.findOne({
      where: {
        id_user,
        sleep_date: data.sleep_date
      },
      transaction
    });

    if (existingSleep) {
      throw new Error(
        'Kamu sudah memiliki catatan tidur pada tanggal tersebut!'
      );
    }

    const sleepResult = calculateSleep(
      data.bedtime,
      data.wake_time
    );

    const sleep = await Sleep.create({
      id_user,
      sleep_date: data.sleep_date,
      bedtime: data.bedtime,
      wake_time: data.wake_time,
      ...sleepResult
    }, { transaction });

    if (sleepResult.points_earned > 0) {
      await user.increment('total_poin', {
        by: sleepResult.points_earned,
        transaction
      });
    }

    return sleep;
  });
};

// PUT: memperbarui catatan tidur
exports.update = async (id_user, id_tidur, data) => {
  return await sequelize.transaction(async (transaction) => {
    const sleep = await Sleep.findOne({
      where: {
        id_tidur,
        id_user
      },
      transaction
    });

    if (!sleep) {
      throw new Error('Catatan tidur tidak ditemukan!');
    }

    const bedtime = data.bedtime ?? sleep.bedtime;
    const wake_time = data.wake_time ?? sleep.wake_time;
    const targetSleepDate = data.sleep_date ?? sleep.sleep_date;

    // Validasi duplikasi tanggal, kecuali catatan yang sedang diperbarui
    const existingSleep = await Sleep.findOne({
      where: {
        id_user,
        sleep_date: targetSleepDate
      },
      transaction
    });

    if (
      existingSleep &&
      existingSleep.id_tidur !== sleep.id_tidur
    ) {
      throw new Error(
        'Kamu sudah memiliki catatan tidur pada tanggal tersebut!'
      );
    }

    const sleepResult = calculateSleep(
      bedtime,
      wake_time
    );

    const previousPoints = sleep.points_earned;
    const newPoints = sleepResult.points_earned;
    const pointDifference = newPoints - previousPoints;

    await sleep.update({
      sleep_date: targetSleepDate,
      bedtime,
      wake_time,
      ...sleepResult
    }, { transaction });

    if (pointDifference !== 0) {
      const user = await User.findByPk(id_user, {
        transaction
      });

      if (!user) {
        throw new Error('Pengguna tidak ditemukan!');
      }

      await user.increment('total_poin', {
        by: pointDifference,
        transaction
      });
    }

    return sleep;
  });
};

// DELETE: menghapus catatan tidur
exports.remove = async (id_user, id_tidur) => {
  return await sequelize.transaction(async (transaction) => {
    const sleep = await Sleep.findOne({
      where: {
        id_tidur,
        id_user
      },
      transaction
    });

    if (!sleep) {
      throw new Error('Catatan tidur tidak ditemukan!');
    }

    const points = sleep.points_earned;

    if (points > 0) {
      const user = await User.findByPk(id_user, {
        transaction
      });

      if (!user) {
        throw new Error('Pengguna tidak ditemukan!');
      }

      await user.decrement('total_poin', {
        by: points,
        transaction
      });
    }

    await sleep.destroy({ transaction });

    return { message: 'Catatan tidur berhasil dihapus!' };
  });
};
