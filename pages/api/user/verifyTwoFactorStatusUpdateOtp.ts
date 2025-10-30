import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../utils/mongodb';
import { authUser } from "../middleware/authUser";
import UserModel from "../../../models/user.model";
import verifyTwoFactorStatusUpdateSchema from '../../../schema/verifyTwoFactorStatusUpdateSchema';

const twoFactorStatusUpdateVerifyOtp = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { username, twoFactorStatusUpdateOtp, twoFactorStatusUniqueId, twoFactorSignInStatus } = req.body;
  const validationError: any = verifyTwoFactorStatusUpdateSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          await dbConnect()
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const user: any = await UserModel.findOne({ email: username }).lean();
            if (user && user.twoFactorSignInStatusUpdateOtp) {
              if (twoFactorStatusUpdateOtp === user.twoFactorSignInStatusUpdateOtp) {
                if (twoFactorStatusUniqueId === user.twoFactorSigninStatusUniqueId) {
                  try {
                    const twoFactorStatusUpdateDetails = await UserModel.updateOne(
                      { email: username },
                      {
                        $set: {
                          twoFactorSignInStatusUpdateOtp: '',
                          twoFactorSigninStatusUniqueId: '',
                          twoFactorSignInStatus: twoFactorSignInStatus
                        }
                      }
                    );
                    return res.status(200).json({
                      message: 'Two factor signin status updated successfully!', data: {
                        updateDetails: twoFactorStatusUpdateDetails
                      }
                    });
                  } catch (error) {
                    return res.status(400).json({ success: false, message: error })
                  }
                } else {
                  return res.status(400).json({ success: false, message: 'Invalid two factor signin status unique id' })
                }
              } else {
                return res.status(400).json({ success: false, message: 'Invalid two factor sign in status otp' })
              }
            } else {
              return res.status(400).json({ success: false, message: "Invalid user" })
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
export default twoFactorStatusUpdateVerifyOtp