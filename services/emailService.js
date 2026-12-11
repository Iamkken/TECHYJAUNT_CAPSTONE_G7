const { google } = require('googleapis');
require('dotenv').config();

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
});

const gmail = google.gmail({
    version: 'v1',
    auth: oauth2Client
});

const sendEmail = async (to, subject, message) => {
    const requiredVariables = [
        'GOOGLE_CLIENT_ID',
        'GOOGLE_CLIENT_SECRET',
        'GOOGLE_REFRESH_TOKEN',
        'EMAIL_FROM'
    ];

    for (const variable of requiredVariables) {
        if (!process.env[variable]) {
            throw new Error(`Missing environment variable: ${variable}`);
        }
    }

    const emailContent = [
        `From: ${process.env.EMAIL_FROM}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(message, 'utf8').toString('base64')
    ].join('\r\n');

    const encodedEmail = Buffer
        .from(emailContent)
        .toString('base64url');

    await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
            raw: encodedEmail
        }
    });
};

module.exports = sendEmail;