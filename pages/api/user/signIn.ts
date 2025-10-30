import crypto from 'crypto';
import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import generateTokens from '../helpers/generateToken'
import { NextApiRequest, NextApiResponse } from 'next';
import mailSendingViaSendGrid from '../helpers/mailSendingViaSendGrid';
import uniqid from 'uniqid';
import signInSchema from '../../../schema/signInSchema';

// require('mongoose').model('User').schema.add({ twoFactorAuthOtp: String });

const signInUser = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { username, password } = req.body;
  const validationError: any = signInSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const user: any = await UserModel.findOne({ email: username }).lean();
          if (user) {
            if (user.userVerified === false) {
              return res.status(400).json({ success: false, message: "Your account is not verified.Please verify your account" })
            }
            if (user.active === false) {
              return res.status(400).json({ success: false, message: "Your account is not active.Please contact with adminstrator" })
            }
            const hash = crypto.createHmac('sha512', user.passwordSalt);
            hash.update(password);
            if (hash.digest('hex') === user.passwordHash) {
              if (user.twoFactorSignInStatus === 'enable') {
                const loginUniqueId = uniqid();
                const loginTwoFactorotp = Math.floor(10000 + Math.random() * 80000);
                const mailSendStatus: any = mailSendingViaSendGrid(username, loginTwoFactorotp, null)
                if (mailSendStatus.status === false) {
                  return res.status(400).json({ success: false, data: mailSendStatus.message })
                } else {
                  await UserModel.updateOne(
                    { email: username },
                    {
                      $set: {
                        twoFactorAuthOtp: loginTwoFactorotp,
                        loginUniqueId: loginUniqueId
                      }
                    },
                  );
                  return res.status(200).json({ success: true, message: "An OTP has been sent to your email", data: loginUniqueId })
                }
              } else {
                const tokenDetails = await generateTokens(user);
                const loginResult = {
                  loginToken: tokenDetails.token,
                  refreshToken: tokenDetails.refresh_token,
                  message: 'Successfully logged in',
                };
                return res.status(200).json({ success: true, data: loginResult })
              }
            } else {
              return res.status(400).json({ success: false, message: "Invalid password" })
            }
          } else {
            return res.status(400).json({ success: false, message: "Invalid credentials" })
          }
        } catch (error) {
          return res.status(400).json({ success: false, message: error })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default signInUser
