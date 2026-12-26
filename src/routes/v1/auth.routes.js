const express = require('express');
const router = express.Router();

const authController = require('../../controllers/auth.controller');
const authVal = require('../../validations/auth.validation');
const validate = require('../../middlewares/validate.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');

router.post('/register', authVal.register, validate, authController.register);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;