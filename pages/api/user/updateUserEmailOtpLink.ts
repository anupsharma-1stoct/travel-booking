import { NextApiRequest, NextApiResponse } from "next";
import uniqid from "uniqid";
import UserModel from "../../../models/user.model";
import dbConnect from "../../../utils/mongodb";
import mailSendingViaSendGrid from "../helpers/mailSendingViaSendGrid";
import { authUser } from "../middleware/authUser";

export default async function updateUserEmailOtpLink(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  switch (method) {
    case 'POST':
      try {
        await dbConnect();
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const userDetails = await UserModel.findOne({ _id: req.headers.userId }).lean()
          if (userDetails) {
            const updateUserEmailUniqueId = uniqid();
            const updateUserEmailOtp = Math.floor(10000 + Math.random() * 80000);
            const mailSendStatus: any = mailSendingViaSendGrid(userDetails.email, updateUserEmailOtp, null)
            if (mailSendStatus.status === false) {
              return res.status(400).json({ success: false, data: mailSendStatus.message })
            } else {
              await UserModel.updateOne(
                { _id: req.headers.userId },
                {
                  $set: {
                    emailVerifyOtp: updateUserEmailOtp,
                    loginUniqueId: updateUserEmailUniqueId
                  }
                },
                { upsert: true }
              );
              return res.status(200).json({ success: true, message: 'An otp is send your email,please check your email and verify it', data: updateUserEmailUniqueId })
            }
          } else {
            return res.status(400).json({ success: false, message: "User not found" })
          }
        } else {
          return res.status(400).json({ success: false, message: authUserDetails.message })
        }
      } catch (error: any) {
        if (error.statusCode) {
          return res.status(error.statusCode).json({ success: false, error: error })
        } else {
          return res.status(400).json({ success: false, error: error })
        }
      }
    default:
      return res.status(400).json({ success: false })
  }
}