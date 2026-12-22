import ApiError from '../../utils/ApiError.js';
import asyncHandler from '../../utils/asyncHandler.js';
import { getSettings } from '../../services/settingsService.js';
import { round2 } from '../../services/pricingService.js';
import { ORDER_STATUSES } from '../../utils/constants.js';

const money = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new ApiError(400, 'Amounts must be zero or more.');
  return round2(n);
};
const list = (v) =>
  (Array.isArray(v) ? v : String(v || '').split(','))
    .map((x) => String(x).trim())
    .filter(Boolean)
    .slice(0, 200);

export const getSettingsAdmin = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await getSettings() });
});

export const updateSettingsAdmin = asyncHandler(async (req, res) => {
  const settings = await getSettings();
  const d = req.body?.delivery || {};
  const o = req.body?.orders || {};

  if ('enabled' in d) settings.delivery.enabled = d.enabled === true;
  if ('standardCharge' in d) settings.delivery.standardCharge = money(d.standardCharge);
  if ('freeDeliveryAbove' in d) {
    settings.delivery.freeDeliveryAbove = d.freeDeliveryAbove === '' || d.freeDeliveryAbove == null ? null : money(d.freeDeliveryAbove);
  }
  if (Array.isArray(d.zones)) {
    settings.delivery.zones = d.zones
      .slice(0, 50)
      .map((z) => ({
        name: String(z?.name || '').trim().slice(0, 80),
        states: list(z?.states),
        pinPrefixes: list(z?.pinPrefixes).filter((p) => /^\d{1,6}$/.test(p)),
        charge: money(z?.charge ?? 0),
      }))
      .filter((z) => z.name);
  }
  if ('unavailableStates' in d) settings.delivery.unavailableStates = list(d.unavailableStates);
  if ('unavailablePinCodes' in d) settings.delivery.unavailablePinCodes = list(d.unavailablePinCodes).filter((p) => /^\d{6}$/.test(p));

  if (Array.isArray(o.cancellableStatuses)) {
    settings.orders.cancellableStatuses = o.cancellableStatuses.filter((s) => ORDER_STATUSES.includes(s) && !['delivered', 'cancelled'].includes(s));
  }
  if ('unpaidOrderExpiryMinutes' in o) {
    settings.orders.unpaidOrderExpiryMinutes = Math.max(5, Math.min(1440, Number(o.unpaidOrderExpiryMinutes) || 30));
  }

  await settings.save();
  res.json({ success: true, data: settings });
});