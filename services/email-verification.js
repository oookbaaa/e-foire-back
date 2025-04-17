const { transporter } = require('./mail');
const crypto = require('crypto');

// Generate a 6-digit numeric OTP
const generateVerificationCode = () => {
    return crypto.randomInt(100000, 999999).toString();
};

// Send verification email with improved template
const sendVerificationEmail = async (email, verificationCode) => {
    const mailOptions = {
        from: `"${process.env.EMAIL_SENDER_NAME}" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Code de vérification - eFoire',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #333;">Vérification de votre email</h2>
                <p>Bonjour,</p>
                <p>Votre code de vérification est :</p>
                <div style="background-color: #f5f5f5; padding: 15px; margin: 20px 0; text-align: center; font-size: 24px; letter-spacing: 2px;">
                    <strong>${verificationCode}</strong>
                </div>
                <p>Ce code expirera dans 10 minutes.</p>
                <p>Si vous n'avez pas demandé cette vérification, veuillez ignorer cet email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #666; font-size: 12px;">Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Error sending verification email:', error);
        return false;
    }
};

module.exports = {
    generateVerificationCode,
    sendVerificationEmail
}; 