const router = require('express').Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const logger = require('../utils/logger');

router.post('/', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  switch (event.type) {
    case 'payment_intent.payment_failed':
      logger.warn(`Payment failed: ${event.data.object.id}`);
      break;

    case 'charge.refunded':
      logger.info(`Charge refunded: ${event.data.object.id}`);
      break;

    default:
      logger.info(`Unhandled webhook event: ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = router;
