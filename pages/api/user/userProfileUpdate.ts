import { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../utils/mongodb';
import { authUser } from "../middleware/authUser";
import UserModel from "../../../models/user.model";
import userProfileSchema from '../../../schema/userProfileUpdateSchema';


const userProfileUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { newFullName, newMobile, newCity } = req.body;
  const validationError: any = userProfileSchema.validate(req.body, {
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
            const userDetails = await UserModel.findOne({ _id: req.headers.userId }).lean();
            if (userDetails) {
              const profileUpdateDetails = await UserModel.updateOne(
                { _id: req.headers.userId },
                {
                  $set: {
                    fullName: newFullName,
                    mobile: newMobile,
                    city: newCity,
                  }
                },
                { upsert: true }
              );
              return res.status(200).json({
                message: 'profile updated successfully!', data: {
                  updateDetails: profileUpdateDetails
                }
              });
            } else {
              return res.status(400).json({ success: false, message: "User not found" });
            }
          } else {
            return res.status(400).json({ success: false, message: authUserDetails.message })
          }
        } catch (error: any) {
          if (error.statusCode) {
            return res.status(error.statusCode).json({ success: false, error: error });
          } else {
            return res.status(400).json({ success: false, error: error });
          }
        }
      default:
        return res.status(400).json({ success: false });
    }
  }
}
export default userProfileUpdate