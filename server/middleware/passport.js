const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/User");

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.SERVER_URL || "http://localhost:5000"}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user exists by googleId
        let user = await User.findOne({ googleId: profile.id });

        if (user) return done(null, user);

        // Check if email already registered (local account)
        const email = profile.emails?.[0]?.value;
        user = await User.findOne({ email });

        if (user) {
          // Link Google to existing account
          user.googleId = profile.id;
          user.provider = "google";
          if (!user.avatar) user.avatar = profile.photos?.[0]?.value || null;
          await user.save();
          return done(null, user);
        }

        // Create new Google user
        user = await User.create({
          googleId: profile.id,
          username: profile.displayName?.slice(0, 20) || "User",
          email,
          avatar: profile.photos?.[0]?.value || null,
          provider: "google",
        });

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

module.exports = passport;
