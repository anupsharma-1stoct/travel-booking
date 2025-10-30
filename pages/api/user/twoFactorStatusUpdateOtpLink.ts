import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../utils/mongodb';
import { authUser } from "../middleware/authUser";
import UserModel from "../../../models/user.model";
import mailSendingViaSendGrid from '../helpers/mailSendingViaSendGrid';
import uniqid from 'uniqid';

export default async function twoFactorStatusUpdateOtpLink(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  switch (method) {
    case 'POST':
      try {
        await dbConnect();
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const userDetailsById = await UserModel.findOne({ _id: req.headers.userId }).lean()
          if (userDetailsById) {
            const twoFactorSigninUniqueId = uniqid();
            const loginTwoFactorStatusOtp = Math.floor(10000 + Math.random() * 80000);
            const mailSendStatus: any = mailSendingViaSendGrid(userDetailsById.email, loginTwoFactorStatusOtp, null)
            if (mailSendStatus.status === false) {
              return res.status(400).json({ success: false, data: mailSendStatus.message })
            } else {
              const twoFactorStatusUpdateDetails = await UserModel.updateOne(
                { _id: req.headers.userId },
                {
                  $set: {
                    twoFactorSignInStatusUpdateOtp: loginTwoFactorStatusOtp,
                    twoFactorSigninStatusUniqueId: twoFactorSigninUniqueId
                  }
                },
                { upsert: true }
              );
              return res.status(200).json({
                message: 'An otp is send to your email register email.Please check and verify it', data: {
                  twoFactorSigninUniqueId: twoFactorSigninUniqueId,
                  updateDetails: twoFactorStatusUpdateDetails
                }
              });
            }
          } else {
            return res.status(400).json({ success: false, message: "No user found" })
          }
        } else {
          return res.status(400).json({ success: false, message: authUserDetails.message })
        }
      } catch (error: any) {
        if (error.statusCode) {
          res.status(error.statusCode).json({ success: false, error: error })
        } else {
          res.status(400).json({ success: false, error: error })
        }
      }
    default:
      return res.status(400).json({ success: false })
  }
}