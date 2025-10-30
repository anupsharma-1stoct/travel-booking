import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../utils/mongodb";
import * as jwt from 'jsonwebtoken';
import UserModel from "../../../models/user.model";
import generateTokens from "../helpers/generateToken";
import generateTokenByRefreshTokenSchema from "../../../schema/generateTokenByRefreshTokenSchema";

const generateTokenByRefreshToken = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const refreshToken = req.body.refreshToken
  const validationError: any = generateTokenByRefreshTokenSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect();
          const refreshSecret: any = process.env.REFRESH_SECRET
          const decoded: any = jwt.verify(refreshToken, refreshSecret);
          if (decoded && decoded.userId) {
            const user: any = await UserModel.findOne({ _id: decoded.userId }).lean();
            const tokenDetails = await generateTokens(user);
            const tokenResult = {
              loginToken: tokenDetails.token,
              refreshToken: tokenDetails.refresh_token
            };
            return res.status(200).json({ success: true, data: tokenResult })
          } else {
            return res.status(400).json({ success: false, message: 'Refresh' })
          }
        } catch (error: any) {
          if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Invalid token.Your refresh token is expired' })
          } else {
            return res.status(400).json({ success: false, message: error })
          }
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default generateTokenByRefreshToken