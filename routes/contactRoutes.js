const express = require('express');
const contactController = require('../controllers/contactController');
const { contactValidationRules } = require('../middleware/validation');
const { contactLimiter } = require('../middleware/rateLimit');

const router = express.Router();

// Public routes
router.post('/submit', contactLimiter, contactValidationRules, contactController.submitContact);
router.get('/subjects', contactController.getSubjects);

// Admin routes
router.get('/', contactController.getContacts);
router.get('/stats', contactController.getContactStats);
router.get('/:id', contactController.getContactById);
router.patch('/:id/status', contactController.updateContactStatus);

module.exports = router;