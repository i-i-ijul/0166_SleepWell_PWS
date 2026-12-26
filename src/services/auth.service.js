const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Register
exports.register = async (data) => {
  const nama = data.nama.trim();
  const email = data.email.trim().toLowerCase();
  const password = data.password;

  const existingUser = await User.findOne({
    where: { email }
  });

  if (existingUser) {
    throw new Error('Email sudah terdaftar!');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    nama,
    email,
    password: hashedPassword,
    total_poin: 0
  });

  const { password: _, ...userData } = user.toJSON();

  return userData;
};

// Login
exports.login = async (email, password) => {
  const user = await User.findOne({
    where: { email: email.trim().toLowerCase() }
  });

  if (!user) {
    throw new Error('Email atau password salah!');
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error('Email atau password salah!');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET belum dikonfigurasi!');
  }

  const token = jwt.sign(
    {
      id_user: user.id_user,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    }
  );

  const { password: _, ...userData } = user.toJSON();

  return {
    token,
    user: userData
  };
};

// Mengambil profil pengguna yang sedang login
exports.getMe = async (id_user) => {
  const user = await User.findByPk(id_user, {
    attributes: {
      exclude: ['password']
    }
  });

  if (!user) {
    throw new Error('Pengguna tidak ditemukan!');
  }

  return user;
};