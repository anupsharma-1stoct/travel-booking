import crypto from 'crypto';
import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import { NextApiRequest, NextApiResponse } from 'next';
import mailSendingViaSendGrid from '../helpers/mailSendingViaSendGrid';
import signInSchema from '../../../schema/signInSchema';

// require('mongoose').model('User').schema.add({ twoFactorAuthOtp: String });

const twoFactorSignInOtpLink = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { username, password } = req.body;
  const validationError: any = signInSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect();
          const user: any = await UserModel.findOne({ email: username }).lean();
          if (user) {
            const hash = crypto.createHmac('sha512', user.passwordSalt);
            hash.update(password);
            if (hash.digest('hex') === user.passwordHash) {
              const loginTwoFactorotp = Math.floor(10000 + Math.random() * 80000);
              const mailSendStatus: any = mailSendingViaSendGrid(username, loginTwoFactorotp, null)
              if (mailSendStatus.status === false) {
                return res.status(400).json({ success: false, data: mailSendStatus.message })
              } else {
                await UserModel.updateOne(
                  { email: username },
                  { twoFactorAuthOtp: loginTwoFactorotp }
                );
                return res.status(200).json({ success: true, message: "An OTP has been sent to your email.Please check it and verify it." })
              }
            } else {
              return res.status(400).json({ success: false, message: "Invalid password" })
            }
          } else {
            return res.status(200).json({ success: false, message: "No user found" })
          }
        } catch (error) {
          return res.status(400).json({ success: false, message: error })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default twoFactorSignInOtpLink