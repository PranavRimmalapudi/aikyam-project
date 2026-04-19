const express = require('express');
const { body } = require('express-validator');
const { register, login, verify } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const registerRules = [
  body('display_name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
    .matches(/\d/).withMessage('Password must contain at least one number.'),
];

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('A valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

router.post('/register', registerRules, register);
router.post('/login', loginRules, login);
router.get('/verify', requireAuth, verify);

module.exports = router;
