import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import passport from "passport";
import UserModel from "../models/user.model";
import dbConnect from "../utils/mongodb";
import generateTokens from "../pages/api/helpers/generateToken";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_ID as string,
      clientSecret: process.env.GOOGLE_SECRET as string,
      callbackURL: "/api/oauth2/redirect/google",
    },
    async (_accessToken, _refreshToken, profile, cb: any) => {
      try {
        await dbConnect()
        console.log({ profile });

        const googleUserDetails: any = await UserModel.findOneAndUpdate(
          { "email": profile._json.email },
          {
            $set: {
              fullName: profile.displayName,
              email: profile._json.email,
              role: 'USER',
              image: profile._json.picture,
              provider: profile.provider
            }
          },
          {
            "upsert": true,
            new: true
          },
        )
        const tokenDetails = await generateTokens(googleUserDetails);
        const loginResult = {
          loginToken: tokenDetails.token,
          refreshToken: tokenDetails.refresh_token,
          message: 'Successfully logged in',
        };
        return cb(null, profile, loginResult);
      } catch (error: any) {
        return error
      }
    }
  )
);


passport.serializeUser((user: any, token: any, cb: (arg0: null, arg1: any, arg2: any) => any) => {
  process.nextTick(function () {
    return cb(null, user, token);
  });
});

passport.deserializeUser(function (
  user: any,
  token: any,
  cb: (arg0: null, arg1: any, arg2: any) => any
) {
  process.nextTick(function () {
    return cb(null, user, token);
  });
});

export default passport;