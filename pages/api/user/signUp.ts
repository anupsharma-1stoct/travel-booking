import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import { NextApiRequest, NextApiResponse } from 'next';
import { generateHash } from '../helpers/generateHashPass';
import mailSendingViaSendGrid from '../helpers/mailSendingViaSendGrid';
import signUpSchema from '../../../schema/signUpSchema';

const signUpUser = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const validationError: any = signUpSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const getUserDetails = await UserModel.findOne({ email: req.body.email }).lean()
          if (getUserDetails) {
            return res.status(400).json({ success: false, message: 'User already exist' })
          } else {
            let { hash, salt } = generateHash(req.body.userpassword);
            req.body.passwordSalt = salt
            req.body.passwordHash = hash
            req.body.role = 'USER'
            const emailVerifyOtp = Math.floor(10000 + Math.random() * 80000);
            const mailSendStatus: any = await mailSendingViaSendGrid(req.body.email, emailVerifyOtp, null)
            if (mailSendStatus.status === false) {
              return res.status(400).json({ success: false, data: mailSendStatus.message })
            } else {
              req.body.emailVerifyOtp = emailVerifyOtp
              const user = await UserModel.create(req.body)
              return res.status(200).json({ success: true, message: 'User successfully added but user is not verified.An otp is send your email,please check your email and verify it' })
            }
          }
        } catch (error) {
          return res.status(400).json({ success: false, data: error })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default signUpUser
