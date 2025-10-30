import crypto from 'crypto';
import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import resetPasswordSchema from '../../../schema/resetPasswordSchema';
import dbConnect from "../../../utils/mongodb";
import { generateHash } from "../helpers/generateHashPass";

const resetPassword = async function (req: NextApiRequest, res: NextApiResponse) {
  let userDetails
  const { method } = req
  const { email, oldPassword, newPassword } = req.body
  const validationError: any = resetPasswordSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          userDetails = await UserModel.findOne({
            email: email
          }).lean();
          if (userDetails) {
            const oldPasswordDetails = crypto.createHmac('sha512', userDetails.passwordSalt).update(oldPassword).digest('hex');
            if (oldPasswordDetails === userDetails.passwordHash) {
              let newPasswordDetails = generateHash(newPassword);
              try {
                await UserModel.updateOne(
                  { email: userDetails.email },
                  {
                    $set: {
                      passwordHash: newPasswordDetails.hash,
                      passwordSalt: newPasswordDetails.salt
                    }
                  }
                )
                return res.status(200).json({ success: true, message: "Password reset success" })
              } catch (error) {
                return res.status(400).json({ success: false, message: error })
              }
            } else {
              return res.status(400).json({ success: false, message: "Invalid old password" })
            }
          } else {
            return res.status(200).json({ success: false, message: "User not found" })
          }
        } catch (error) {
          return res.status(400).json({ success: false, message: error })
        }
    }
  }
}
export default resetPassword