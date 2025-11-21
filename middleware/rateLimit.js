const rateLimit = require('express-rate-limit');

// Rate limiting for contact form submissions
const contactLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5, // 5 requests per window
  message: {
    success: false,
    error: 'Too many contact requests',
    message: 'Please try again later. You can only submit 5 contact requests every 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  contactLimiter
};