// Creates the starter content pages. Pages that already exist are NOT changed (so admin edits are safe).
//   npm run seed:pages               (create the missing pages)
//   npm run seed:pages -- --force    (overwrite all of them with the starter text again)
// These are STARTER texts. Review them, add your exact details, and have the legal pages checked before launch.
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Page from '../models/Page.js';

const force = process.argv.includes('--force');

const PAGES = [
  {
    slug: 'about-us',
    title: 'About Us',
    content: `# Big knowledge in small cards

RBIQ (Right Brain Intelligence Quotient) offers educational flashcards that help children and learners build focus, memory, creativity and confidence. RBIQ is a unit of Miway Teaching Aids Pvt. Ltd.

## Our flashcard ranges

- **Smart Start Cards:** topic sets for early learners.
- **Jumbo Cards:** large, easy-to-see cards.
- **Geo Cards:** countries of the world.
- **Places Pictionaries:** places and landmarks.

## A simple daily routine

We believe in short, regular practice: 10 minutes in the morning and 10 minutes in the evening. Small steps every day lead to a stronger brain and a brighter future.

## Get in touch

Questions or ideas? Visit our [Contact Us](/contact-us) page. We would love to hear from you.`,
  },
  {
    slug: 'faq',
    title: 'Frequently Asked Questions',
    content: `Find quick answers below. If you cannot find what you need, please [contact us](/contact-us).

## How do I place an order?
Add the flashcards you like to your cart, choose your delivery address at checkout, review the total and pay securely online.

## Which payment methods can I use?
UPI, debit and credit cards, net banking and other methods supported by our payment partner, Razorpay.

## Do I need an account to buy?
You can browse and fill your cart as a guest. To check out you need to log in and verify your mobile number, so that our delivery team can reach you.

## How can I track my order?
Open **My Orders** from your account menu. You can see each stage of your order, and the courier and tracking number once it has been shipped.

## Can I cancel my order?
You can cancel from **My Orders** while the order is still in a stage that allows it, usually before it is shipped. See our [Return & Refund Policy](/refund-policy).

## How much is delivery?
The delivery charge is shown at checkout for your address. Free delivery may be available above a certain order value.

## Do you deliver outside India?
Currently we deliver within India.

## How do I contact you?
Use our [Contact Us](/contact-us) page and we will get back to you.`,
  },
  {
    slug: 'contact-us',
    title: 'Contact Us',
    content: `We would love to hear from you. Send us a message using the form below, or reach us using the details on this page.`,
  },
  {
    slug: 'shipping-policy',
    title: 'Shipping Policy',
    content: `## Where we deliver
We deliver flashcards across India. Delivery may not be available to some locations. Checkout tells you if we cannot deliver to your address.

## Delivery charges
The delivery charge depends on your address and order value, and is shown at checkout before you pay. Free delivery may be offered above a certain order value.

## Processing and shipping
After your payment is confirmed we prepare your order. Once it is shipped, your **My Orders** page shows the courier and tracking number. Delivery times depend on your location and the courier. An expected delivery date is shown when one is available.

## Your delivery address
Orders are delivered to the address you select at checkout. Please check it carefully. If you need to change it, contact us as soon as possible, before the order is shipped.

## Digital content
Where a product includes videos, access is unlocked in your account after your payment is confirmed.

## Questions
Please visit our [Contact Us](/contact-us) page.`,
  },
  {
    slug: 'refund-policy',
    title: 'Return & Refund Policy',
    content: `## Cancelling an order
You can cancel an order from **My Orders** while it is in a stage that allows cancellation, usually before it has been shipped. If you have already paid, our team will refund the amount to your original payment method.

## Damaged, defective or wrong items
If your order arrives damaged, defective or different from what you ordered, please contact us as soon as possible after delivery. Include your order number and photos of the item. After checking, we will arrange a replacement or a refund.

## How refunds are made
Refunds are made to the original payment method through our payment partner, Razorpay. The time taken to show in your account depends on your bank or card provider.

## Questions
Please visit our [Contact Us](/contact-us) page with your order number.`,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    content: `Miway Teaching Aids Pvt. Ltd. (RBIQ) respects your privacy. This page explains what information we collect and how we use it.

## Information we collect
- **Account details:** your name, email address and mobile number when you register or log in.
- **Order details:** the items you buy, your delivery addresses and order history.
- **Location:** your precise location is used **only** if you press "Use My Current Location" and allow your browser to share it. It is used to fill in your address and is saved only if you save that address.
- **Messages:** what you send us through the contact form.

## How we use it
To create your account, process and deliver your orders, send order updates, provide customer support, and keep our store secure.

## Who we share it with
We use trusted services to run the store: Firebase (login), Razorpay (payments), Google Maps (address search and maps), Cloudinary (images) and MongoDB Atlas (database). They receive only what they need to provide their service. We do not sell your personal information. Your card or UPI details are handled by Razorpay and are not stored by us.

## Storage on your device
We store your cart and wishlist on your device so they are available when you return.

## Your choices
You can ask us to correct or delete your information by contacting us through the [Contact Us](/contact-us) page.

## Changes
We may update this policy from time to time. The latest version is always on this page.`,
  },
  {
    slug: 'terms-and-conditions',
    title: 'Terms & Conditions',
    content: `By using this website you agree to these terms.

## Who we are
This store is operated by Miway Teaching Aids Pvt. Ltd. (RBIQ).

## Your account
You must provide correct information and keep your login secure. You are responsible for activity on your account.

## Products and prices
We try to keep product information, prices and availability accurate. Prices are in Indian Rupees. If a product is unavailable or a price was shown incorrectly, we may cancel the order and refund any payment made.

## Orders and payment
An order is confirmed after your payment is successfully received. Payments are processed securely by Razorpay.

## Delivery, cancellation and refunds
These are explained in our [Shipping Policy](/shipping-policy) and [Return & Refund Policy](/refund-policy).

## Our content
The text, images, videos and designs on this website belong to us or our licensors. Please do not copy or reuse them without our permission. Videos unlocked with a purchase are for your personal, non-commercial use.

## Limitation
To the extent permitted by law, we are not liable for indirect losses arising from the use of this website.

## Governing law
These terms are governed by the laws of India.

## Contact
Please visit our [Contact Us](/contact-us) page.`,
  },
];

async function run() {
  await connectDB();
  let created = 0;
  let replaced = 0;
  let kept = 0;
  for (const p of PAGES) {
    const existing = await Page.findOne({ slug: p.slug });
    if (!existing) {
      await Page.create({ ...p, status: 'published' });
      created += 1;
    } else if (force) {
      existing.set({ title: p.title, content: p.content, status: 'published' });
      await existing.save();
      replaced += 1;
    } else {
      kept += 1;
    }
  }
  console.log(`Pages: ${created} created, ${replaced} overwritten, ${kept} left unchanged.`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());