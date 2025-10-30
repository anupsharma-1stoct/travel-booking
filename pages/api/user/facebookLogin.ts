import passport from "../../../lib/passport-facebook";
import nextConnect from "next-connect";

export default nextConnect()
  .use(passport.initialize())
  .get(
    passport.authenticate("facebook", {
      scope: ["email"],
    }),
  );