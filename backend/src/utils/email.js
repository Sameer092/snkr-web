const { Resend } = require('resend');
const logger = require('./logger');

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html }) => {
  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'noreply@snkr.app',
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}: ${subject}`);
    return data;
  } catch (error) {
    logger.error(`Email send failed: ${error.message}`);
    throw error;
  }
};

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to SNKR — Your Premium Sneaker Destination',
    html: `
      <!DOCTYPE html>
      <html>
        <head><meta charset="UTF-8"><title>Welcome</title></head>
        <body style="font-family: 'Helvetica Neue', sans-serif; background: #000; color: #fff; margin: 0; padding: 0;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <div style="text-align: center; margin-bottom: 40px;">
              <h1 style="font-size: 32px; font-weight: 900; letter-spacing: -1px; color: #fff;">SNK<span style="color: #ff3e00;">R</span></h1>
            </div>
            <h2 style="font-size: 24px; font-weight: 700;">Welcome, ${name}.</h2>
            <p style="color: #aaa; line-height: 1.6;">You've joined the most exclusive sneaker marketplace. Discover limited drops, authenticated pairs, and exclusive releases.</p>
            <a href="${process.env.CLIENT_URL}/shop" style="display: inline-block; margin-top: 24px; padding: 14px 32px; background: #ff3e00; color: #fff; text-decoration: none; font-weight: 700; border-radius: 4px; font-size: 14px; letter-spacing: 1px; text-transform: uppercase;">Shop Now</a>
          </div>
        </body>
      </html>
    `,
  }),

  resetPassword: (name, resetUrl) => ({
    subject: 'Reset Your SNKR Password',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Helvetica Neue', sans-serif; background: #000; color: #fff; margin: 0; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h1 style="font-size: 28px; font-weight: 900;">SNK<span style="color: #ff3e00;">R</span></h1>
            <h2>Password Reset Request</h2>
            <p style="color: #aaa;">Hi ${name}, click the button below to reset your password. This link expires in 10 minutes.</p>
            <a href="${resetUrl}" style="display: inline-block; margin-top: 24px; padding: 14px 32px; background: #ff3e00; color: #fff; text-decoration: none; font-weight: 700; border-radius: 4px; font-size: 14px; letter-spacing: 1px; text-transform: uppercase;">Reset Password</a>
            <p style="color: #666; font-size: 12px; margin-top: 24px;">If you didn't request this, please ignore this email.</p>
          </div>
        </body>
      </html>
    `,
  }),

  orderConfirmation: (name, order) => ({
    subject: `Order Confirmed — #${order._id}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Helvetica Neue', sans-serif; background: #000; color: #fff; margin: 0; padding: 40px 20px;">
          <div style="max-width: 600px; margin: 0 auto;">
            <h1 style="font-size: 28px; font-weight: 900;">SNK<span style="color: #ff3e00;">R</span></h1>
            <h2 style="color: #4ade80;">Order Confirmed ✓</h2>
            <p style="color: #aaa;">Hi ${name}, your order has been confirmed and is being processed.</p>
            <div style="background: #111; padding: 20px; border-radius: 8px; margin: 24px 0;">
              <p style="margin: 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Order ID</p>
              <p style="margin: 4px 0 0; font-weight: 700;">#${order._id}</p>
              <p style="margin: 16px 0 0; color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Total</p>
              <p style="margin: 4px 0 0; font-weight: 700; font-size: 20px;">$${order.totalPrice.toFixed(2)}</p>
            </div>
            <a href="${process.env.CLIENT_URL}/orders/${order._id}" style="display: inline-block; padding: 14px 32px; background: #ff3e00; color: #fff; text-decoration: none; font-weight: 700; border-radius: 4px; font-size: 14px; letter-spacing: 1px; text-transform: uppercase;">Track Order</a>
          </div>
        </body>
      </html>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
