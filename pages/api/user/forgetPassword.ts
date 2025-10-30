import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import forgetPasswordSchema from "../../../schema/forgetPasswordSchema";
import dbConnect from "../../../utils/mongodb";
import { generateHash } from "../helpers/generateHashPass";

const userAdminForgetPassword = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const forgetPwToken = req.body.forgetPwToken
  const newPassword = req.body.newPassword
  const validationError: any = forgetPasswordSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const userDetails = await UserModel.findOne({
            forgetPassword: forgetPwToken
          }).lean();
          if (userDetails) {
            let { hash, salt } = generateHash(newPassword);
            try {
              await UserModel.updateOne(
                { email: userDetails.email },
                {
                  $set: {
                    passwordHash: hash,
                    passwordSalt: salt,
                    forgetPassword: ""
                  }
                }
              );
              return res.status(200).json({ success: true, message: "Password has been updated successfully" })
            } catch (error) {
              return res.status(400).json({ success: false, message: error })
            }
          } else {
            return res.status(400).json({ success: false, message: "Your forget password link has expired." })
          }
        } catch (err) {
          return res.status(400).json({ success: false, message: err })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default userAdminForgetPassword