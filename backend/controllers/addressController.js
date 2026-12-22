import mongoose from 'mongoose';
import Address from '../models/Address.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { pick } from '../utils/pick.js';
import { canonicalState } from '../utils/indianStates.js';

const FIELDS = [
  'addressType', 'fullName', 'mobileNumber', 'houseNumber', 'street', 'area', 'landmark',
  'city', 'district', 'state', 'pinCode', 'latitude', 'longitude',
];
const MAX_ADDRESSES = 10;

// Only these fields can be written. userId comes from the login, country is always India.
function clean(body) {
  const d = pick(body, FIELDS);
  for (const k of ['fullName', 'houseNumber', 'street', 'area', 'landmark', 'city', 'district', 'pinCode']) {
    if (k in d) d[k] = String(d[k] ?? '').trim() || undefined;
  }
  if ('mobileNumber' in d) {
    const digits = String(d.mobileNumber ?? '').replace(/\D/g, '');
    d.mobileNumber = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  }
  if ('state' in d) {
    d.state = canonicalState(d.state);
    if (!d.state) throw new ApiError(400, 'Please choose a valid Indian state.');
  }
  for (const k of ['latitude', 'longitude']) {
    if (k in d) {
      const n = d[k] === '' || d[k] === null ? NaN : Number(d[k]);
      d[k] = Number.isFinite(n) ? n : undefined;
    }
  }
  return d;
}

const findOwned = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid address.');
  // Ownership check: the address must belong to the logged-in customer.
  const address = await Address.findOne({ _id: req.params.id, userId: req.user._id });
  if (!address) throw new ApiError(404, 'Address not found.');
  return address;
};

const clearDefault = (userId) => Address.updateMany({ userId, isDefault: true }, { isDefault: false });

export const listAddresses = asyncHandler(async (req, res) => {
  const data = await Address.find({ userId: req.user._id }).sort({ isDefault: -1, updatedAt: -1 }).select('-__v').lean();
  res.json({ success: true, data });
});

export const createAddress = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const count = await Address.countDocuments({ userId });
  if (count >= MAX_ADDRESSES) throw new ApiError(400, `You can save up to ${MAX_ADDRESSES} addresses. Please delete one first.`);

  const makeDefault = count === 0 || req.body?.isDefault === true;
  const address = new Address({ ...clean(req.body), userId, isDefault: makeDefault });
  await address.validate(); // validate BEFORE touching the current default
  if (makeDefault) await clearDefault(userId);
  await address.save();
  res.status(201).json({ success: true, data: address });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = await findOwned(req);
  address.set(clean(req.body));
  await address.validate();
  if (req.body?.isDefault === true && !address.isDefault) {
    await clearDefault(req.user._id);
    address.isDefault = true;
  }
  await address.save();
  res.json({ success: true, data: address });
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await findOwned(req);
  if (!address.isDefault) {
    await clearDefault(req.user._id);
    address.isDefault = true;
    await address.save();
  }
  res.json({ success: true, data: address });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await findOwned(req);
  const wasDefault = address.isDefault;
  await address.deleteOne();
  if (wasDefault) {
    const next = await Address.findOne({ userId: req.user._id }).sort({ updatedAt: -1 });
    if (next) {
      next.isDefault = true;
      await next.save();
    }
  }
  res.json({ success: true, data: { deleted: true } });
});