import Settings from '../models/Settings.js';

// Returns the single settings document, creating it with defaults on first use.
export const getSettings = () =>
  Settings.findOneAndUpdate({ key: 'main' }, { $setOnInsert: { key: 'main' } }, { upsert: true, returnDocument: 'after' });