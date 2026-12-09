const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    requireTLS: true,
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 60000,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

   

const sendEmail = async (to, subject, message) => {
    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text: message
    });
};

module.exports = sendEmail;