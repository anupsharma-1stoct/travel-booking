import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import verifyTwoFactorAuthSchema from "../../../schema/verifyTwoFactorAuthSchema";
import dbConnect from "../../../utils/mongodb";
import generateToken from "../helpers/generateToken";

const verifyTwoFactorAuth = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { username, twoFactorAuthOtp, loginUniqueId } = req.body;
  const validationError: any = verifyTwoFactorAuthSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect()
          const user: any = await UserModel.findOne({ email: username }).lean();
          if (user && user.twoFactorAuthOtp) {
            if (twoFactorAuthOtp === user.twoFactorAuthOtp) {
              if (loginUniqueId === user.loginUniqueId) {
                let tokenDetails = generateToken(user);
                try {
                  await UserModel.updateOne(
                    { email: username },
                    {
                      $set: {
                        twoFactorAuthOtp: '',
                        loginUniqueId: ''
                      }
                    }
                  );
                  return res.status(200).json({
                    success: true,
                    data: {
                      loginToken: (await tokenDetails).token,
                      loginRefreshToken: (await tokenDetails).refresh_token,
                      message: 'Successfully logged in'
                    }
                  })
                } catch (error) {
                  return res.status(400).json({ success: false, message: error })
                }
              } else {
                return res.status(400).json({ success: false, message: 'Invalid login unique id' })
              }

            } else {
              return res.status(400).json({ success: false, message: 'Invalid otp' })
            }

          } else {
            return res.status(400).json({ success: false, message: "Invalid user" })
          }
        } catch (error) {
          return res.status(400).json({ success: false, message: error })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default verifyTwoFactorAuth