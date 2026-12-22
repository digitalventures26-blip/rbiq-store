// GET /api/auth/me: the logged-in customer's record (created on first login).
export const me = (req, res) => {
  const u = req.user;
  res.json({
    success: true,
    data: {
      _id: u._id,
      fullName: u.fullName || '',
      email: u.email || '',
      phone: u.phone || '',
      emailVerified: u.emailVerified,
      phoneVerified: u.phoneVerified,
      role: u.role,
    },
  });
};