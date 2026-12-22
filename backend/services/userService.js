import User from '../models/User.js';

// Creates the customer record on first login and refreshes the name and contact fields from the verified token.
// The role is only written on INSERT (always "customer") and is never touched afterwards,
// so nothing a user sends can change it.
export async function syncUserFromToken(decoded) {
  const set = {
    lastLoginAt: new Date(),
    emailVerified: Boolean(decoded.email_verified),
    phoneVerified: Boolean(decoded.phone_number),
  };
  if (decoded.email) set.email = decoded.email.toLowerCase();
  if (decoded.phone_number) set.phone = decoded.phone_number;

  if (decoded.name) set.fullName = decoded.name.trim().slice(0, 100);

  const setOnInsert = { role: 'customer', status: 'active' };

  const upsert = (fields) =>
    User.findOneAndUpdate(
      { firebaseUid: decoded.uid },
      { $set: fields, $setOnInsert: setOnInsert },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );

  try {
    return await upsert(set);
  } catch (err) {
    if (err.code !== 11000) throw err;
    // Two first requests raced, or the email already belongs to another account.
    // Try again without the email (and its verified flag, which belongs to that email).
    delete set.email;
    delete set.emailVerified;
    return upsert(set);
  }
}