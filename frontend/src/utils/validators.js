export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

// Returns an error message, or '' when the password is acceptable.
export function passwordProblem(pw) {
  if (pw.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Include at least one letter and one number.';
  return '';
}

export const nameProblem = (v) => {
  const n = v.trim();
  if (n.length < 2) return 'Please enter your full name.';
  if (n.length > 60) return 'Name is too long.';
  return '';
};
export const isIndianMobile = (v) => /^[6-9]\d{9}$/.test(v);