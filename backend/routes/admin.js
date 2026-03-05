const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/auth');
const {
  registerAdmin,
  loginAdmin,
  getAdminProfile
} = require('../controllers/adminController');

// Public routes
router.post('/register', registerAdmin);
router.post('/login', loginAdmin);

// Protected routes
router.get('/profile', protectAdmin, getAdminProfile);

module.exports = router;