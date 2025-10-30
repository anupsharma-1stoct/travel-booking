import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import verifyUpdateUserEmailSchema from "../../../schema/verifyUpdateUserEmailSchema";
import dbConnect from "../../../utils/mongodb";
import { authUser } from "../middleware/authUser";

const updateUserEmailOtpLink = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { oldUserEmail, newUserEmail, updateEmailVerifyOtp, updateEmailUniqueId } = req.body
  const validationError: any = verifyUpdateUserEmailSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect();
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const userDetails = await UserModel.findOne({ _id: req.headers.userId }).lean()
            if (userDetails) {
              if (oldUserEmail === userDetails.email) {
                const newUserEmailCheck = await UserModel.findOne({ email: newUserEmail }).lean()
                if (newUserEmailCheck) {
                  return res.status(400).json({ success: false, message: "Your new email already exist.Please use different email" })
                } else {
                  if (updateEmailVerifyOtp === userDetails.emailVerifyOtp) {
                    if (updateEmailUniqueId === userDetails.loginUniqueId) {
                      await UserModel.updateOne(
                        { _id: req.headers.userId },
                        {
                          $set: {
                            email: newUserEmail,
                            loginUniqueId: '',
                            emailVerifyOtp: ''
                          }
                        }
                      );
                      return res.status(200).json({ success: true, message: "Email update success" })
                    } else {
                      return res.status(400).json({ success: false, message: 'Invalid login unique id' })
                    }
                  } else {
                    return res.status(400).json({ success: false, message: 'Invalid otp' })
                  }
                }
              } else {
                return res.status(400).json({ success: false, message: "Your old email not match.Please check it" })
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
}
export default updateUserEmailOtpLink