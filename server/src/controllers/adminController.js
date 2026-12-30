export function getAdminWelcome(req, res) {
  res.json({ message: `Welcome, ${req.user.name}. You are logged in as an admin.` });
}
