import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import verifyNewUserEmailOtpSchema from "../../../schema/verifyNewUserEmailOtpSchema";
import dbConnect from "../../../utils/mongodb";

const verifyNewUserEmailOtp = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { email, emailVerifyOtp } = req.body;
  const validationError: any = verifyNewUserEmailOtpSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect()
          const user: any = await UserModel.findOne({ email: email }).lean();
          if (user && user.emailVerifyOtp) {
            if (emailVerifyOtp === user.emailVerifyOtp) {
              try {
                await UserModel.updateOne(
                  { email: email },
                  {
                    $set: {
                      userVerified: true,
                      emailVerifyOtp: ''
                    }
                  }
                );
                return res.status(200).json({ success: true, message: "user verification success" })
              } catch (error) {
                return res.status(400).json({ success: false, message: error })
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
export default verifyNewUserEmailOtp