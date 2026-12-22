// Promote or demote an admin. Run on the server only; there is no website or API route that can do this.
//   npm run make-admin -- you@company.com
//   npm run make-admin -- --remove you@company.com
//   npm run make-admin -- --list
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

const args = process.argv.slice(2);
const remove = args.includes('--remove');
const list = args.includes('--list');
const email = (args.find((a) => !a.startsWith('--')) || '').trim().toLowerCase();

async function run() {
  await connectDB();

  if (list) {
    const admins = await User.find({ role: 'admin' }).select('email phone fullName').lean();
    console.log(admins.length ? admins : 'No admins yet.');
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Usage: npm run make-admin -- someone@company.com   (also: --remove <email>, --list)');
  }

  const user = await User.findOne({ email });
  if (!user) throw new Error('No customer has that email. Log in to the website once with that account first, then run this again.');

  if (remove) {
    const others = await User.countDocuments({ role: 'admin', _id: { $ne: user._id } });
    if (!others) throw new Error('Refusing to remove the last admin.');
    user.role = 'customer';
    await user.save();
    console.log(`${email} is now a customer.`);
    return;
  }

  // Only promote emails the person has proven they own (verified through Firebase).
  if (!user.emailVerified) throw new Error('That account\'s email is not verified yet. Verify it first (check the verification email), log in again, then retry.');

  user.role = 'admin';
  await user.save();
  console.log(`${email} is now an ADMIN.`);
}

run()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());