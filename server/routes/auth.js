const router = require("express").Router();
const passport = require("passport");
const User = require("../models/User");
const { generateToken, requireAuth } = require("../middleware/auth");

// ── Register ──────────────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password)
      return res.status(400).json({ error: "All fields are required" });

    if (password.length < 6)
      return res.status(400).json({ error: "Password must be at least 6 characters" });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ error: "Email already in use" });

    const user = await User.create({ username, email, password, provider: "local" });
    const token = generateToken(user._id);

    res.status(201).json({ token, user: user.toPublic() });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Login ─────────────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || user.provider === "google")
      return res.status(401).json({ error: "Invalid credentials" });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    const token = generateToken(user._id);
    res.json({ token, user: user.toPublic() });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ── Get current user ──────────────────────────────────────
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

// ── Google OAuth — initiate ───────────────────────────────
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"], session: false })
);

// ── Google OAuth — callback ───────────────────────────────
router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login-failed" }),
  (req, res) => {
    const token = generateToken(req.user._id);
    // Redirect to frontend with token in query param
    const clientURL = process.env.CLIENT_URL || "http://localhost:3000";
    res.redirect(`${clientURL}/auth/callback?token=${token}`);
  }
);

router.get("/login-failed", (req, res) => {
  const clientURL = process.env.CLIENT_URL || "http://localhost:3000";
  res.redirect(`${clientURL}/auth/callback?error=google_auth_failed`);
});

module.exports = router;
