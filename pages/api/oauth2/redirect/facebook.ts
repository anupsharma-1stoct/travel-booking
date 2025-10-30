import { NextApiRequest, NextApiResponse } from "next";
import nextConnect from "next-connect";
import passport from "../../../../lib/passport-facebook";
import jwt from "jsonwebtoken";

const secret: any = process.env.SECRET
export default nextConnect().get(
  passport.authenticate("facebook", { session: false }),
  async (req: NextApiRequest & { user: any, authInfo: any }, res: NextApiResponse) => {
    if (req.authInfo.loginToken) {
      jwt.verify(req.authInfo.loginToken, secret, (err: any, verifiedJwt: any) => {
        if (err) {
          res.send(err.message)
        } else {
          // return res.send({ success: true, message: req.authInfo })
          res.setHeader("Set-Cookie", [`facebookLoginToken=${req.authInfo.loginToken};HttpOnly; path=/;`, `facebookRefreshToken=${req.authInfo.refreshToken}; SameSite=Lax; path=/;`, `facebookUserId=${verifiedJwt.userId}; SameSite=Lax; path=/;`])
          res.redirect("/");
        }
      })
    } else {
      res.send(req.authInfo.message)
    }
  }
);

