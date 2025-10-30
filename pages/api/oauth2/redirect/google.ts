import { NextApiRequest, NextApiResponse } from "next";
import nextConnect from "next-connect";
import passport from "../../../../lib/passport-google-auth";
import jwt from "jsonwebtoken";

const secret: any = process.env.SECRET
export default nextConnect().get(
  passport.authenticate("google", { session: false, failureRedirect: '/' }),
  (req: NextApiRequest & { user: any, authInfo: any }, res: NextApiResponse) => {
    jwt.verify(req.authInfo.loginToken, secret, (err: any, verifiedJwt: any) => {
      if (err) {
        res.send(err.message)
      } else {
        res.setHeader("Set-Cookie", [`googleLoginToken=${req.authInfo.loginToken};HttpOnly; path=/;`, `googleRefreshToken=${req.authInfo.refreshToken}; SameSite=Lax; path=/;`, `googleUserId=${verifiedJwt.userId}; SameSite=Lax; path=/;`])
        res.redirect("/");
      }
    })
  }
);

