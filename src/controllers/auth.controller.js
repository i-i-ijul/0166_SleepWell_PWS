const AuthService = require('../services/auth.service');

exports.register = async (req, res) => {
  try {
    const user = await AuthService.register(req.body);
    res.status(201).json({ message: 'Registrasi Berhasil', data: user });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    res.status(200).json({ message: 'Login Berhasil', ...result });
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await AuthService.getMe(req.user.id_user);

    res.status(200).json({
      success: true,
      message: 'Data pengguna berhasil diambil!',
      data: user
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};