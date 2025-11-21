const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({  // ← Fixed here too
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

module.exports = {
  createTransporter
};