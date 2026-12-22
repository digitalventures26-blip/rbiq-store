import ContactMessage from '../models/ContactMessage.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

// POST /api/contact
export const submitContact = asyncHandler(async (req, res) => {
  const b = req.body || {};

  // Honeypot: real visitors never see or fill this hidden field, bots do. Pretend it worked and drop it.
  if (b.website) return res.status(201).json({ success: true, data: { received: true } });

  const name = clean(b.name, 100);
  const email = clean(b.email, 150).toLowerCase();
  const subject = clean(b.subject, 150);
  const message = clean(b.message, 2000);
  let phone = String(b.phone ?? '').replace(/\D/g, '');
  if (phone.length === 12 && phone.startsWith('91')) phone = phone.slice(2);

  if (name.length < 2) throw new ApiError(400, 'Please enter your name.');
  if (!EMAIL.test(email)) throw new ApiError(400, 'Please enter a valid email address.');
  if (phone && !/^[6-9]\d{9}$/.test(phone)) throw new ApiError(400, 'Please enter a valid 10-digit mobile number, or leave it empty.');
  if (message.length < 10) throw new ApiError(400, 'Please write a message of at least 10 characters.');

  await ContactMessage.create({ name, email, phone: phone || undefined, subject: subject || undefined, message });
  res.status(201).json({ success: true, data: { received: true } });
});