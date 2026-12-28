// Authentication routes: public registration/login plus protected account actions.
const router = require('express').Router();
const c      = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

// Public endpoints: these are needed before a user has a valid token.
router.post('/register',         asyncHandler(c.register));
router.post('/login',            asyncHandler(c.login));
router.post('/google',           asyncHandler(c.googleLogin));
router.post('/logout',           c.logout);

// Protected endpoints: `protect` loads the current user into req.user first.
router.get('/me',                protect, asyncHandler(c.getMe));
router.put('/update-profile',    protect, asyncHandler(c.updateProfile));
router.put('/change-password',   protect, asyncHandler(c.changePassword));

module.exports = router;
