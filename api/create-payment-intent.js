// const stripe = require('stripe')(sk_test_51RffYAQvgCZPKVZs2eZVBhfKO0VSirs1MUgc1oqVBGrclWdapwpUTWowXE9Cit5P8xgmqs1iL5eu92NUUG4JJSBO00WArqpeBw);

// /**
//  * Vercel Serverless Function
//  */
// export default async function handler(req, res) {
//   if (req.method !== 'POST') {
//     return res.status(405).send({ error: 'Method not allowed' });
//   }

//   const { amount, currency } = req.body;

//   try {
//     const paymentIntent = await stripe.paymentIntents.create({
//       amount,
//       currency,
//       payment_method_types: ['card'],
//     });

//     res.status(200).json({ clientSecret: paymentIntent.client_secret });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// }
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

module.exports = async function (req, res) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  console.log("🔥 ENV KEY USED:", stripeKey?.slice(0, 8)); // should show: sk_test...

  if (!stripeKey || stripeKey.startsWith("pk_")) {
    console.error("❌ WRONG KEY USED:", stripeKey);
    return res.status(500).json({ error: "Environment key is invalid or not loaded" });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { amount, currency } = req.body;

  if (!amount || !currency) {
    return res.status(400).json({ error: 'Missing amount or currency' });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency,
      automatic_payment_methods: { enabled: true },
    });

    return res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error("❌ Stripe error:", err.message);
    return res.status(500).json({ error: 'Stripe failed: ' + err.message });
  }
};
