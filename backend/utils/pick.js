// Copies only the listed keys, so clients can never write fields we didn't intend (like "role").
export const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj && Object.hasOwn(obj, k)).map((k) => [k, obj[k]]));