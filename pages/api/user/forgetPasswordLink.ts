import { NextApiRequest, NextApiResponse } from "next";
import UserModel from "../../../models/user.model";
import forgetPasswordLinkSchema from "../../../schema/forgetPasswordLinkSchema";
import dbConnect from "../../../utils/mongodb";
import { generateSalt } from "../helpers/generateHashPass";
import mailSendingViaSendGrid from "../helpers/mailSendingViaSendGrid";
import validate from "../middleware/validation";

// require('mongoose').model('User').schema.add({ forgetPassword: String, default: "" });

const userAdminForgetPasswordLink = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const validationError: any = forgetPasswordLinkSchema.validate(req.body, {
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
            email: req.body.email
          }).lean();
          if (userDetails) {
            const forgetPWtoken = generateSalt();
            const link: any = `${process.env.FORGET_PASS_URL}/forget_password/${forgetPWtoken}`;
            const mailSendStatus: any = mailSendingViaSendGrid(userDetails.email, link, null)
            if (mailSendStatus.status === false) {
              return res.status(400).json({ success: false, data: mailSendStatus.message })
            } else {
              await UserModel.updateOne(
                { email: userDetails.email },
                { forgetPassword: forgetPWtoken }
              );
              return res.status(200).json({ success: true, message: "Link has been sent to your register email address.Please check it and verify it." })
            }
          } else {
            return res.status(400).json({ success: false, message: "User doesn't exist" })
          }
        } catch (err) {
          return res.status(400).json({ success: false, message: err })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default userAdminForgetPasswordLink