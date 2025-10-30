import { Strategy as FacebookStrategy } from "passport-facebook";
import passport from "passport";
import dbConnect from "../utils/mongodb";
import UserModel from "../models/user.model";
import generateTokens from "../pages/api/helpers/generateToken";

// require('mongoose').model('User').schema.add({ 'socialId': String, default: "" });

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_ID as string,
      clientSecret: process.env.FACEBOOK_SECRET as string,
      callbackURL: "/api/oauth2/redirect/facebook",
      profileFields: ['id', 'displayName', 'photos', 'email']
    },
    async (_accessToken: any, _refreshToken: any, profile: {
      provider: any;
      _json: any; id: any; displayName: any;
    }, cb: (arg0: any, arg1: any, arg2: any) => any) => {
      try {
        await dbConnect()
        const email: any = profile ? profile._json.email : null

        if (email) {
          const fbUserUpdateDetails = await UserModel.findOneAndUpdate(
            { email: email },
            {
              $set: {
                fullName: profile.displayName,
                role: 'USER',
                email: email,
                image: profile._json.picture.data.url,
                provider: profile.provider
              }
            },
            { upsert: true, new: true },
          )
          const tokenDetails = await generateTokens(fbUserUpdateDetails);
          const loginResult = {
            loginToken: tokenDetails.token,
            refreshToken: tokenDetails.refresh_token,
            message: 'Successfully logged in',
          };
          return cb(null, profile, loginResult);
        } else {
          return cb(null, profile, { message: 'Please provide your email first' });
        }
      } catch (error: any) {
        return error
      }
    }
  ))

export default passport