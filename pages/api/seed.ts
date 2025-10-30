import { NextApiRequest, NextApiResponse } from "next"
import UserModel from "../../models/user.model"
import { generateHash } from "./helpers/generateHashPass"
import dbConnect from "../../utils/mongodb"

export default async function main(req: NextApiRequest, res: NextApiResponse) {
  const superAdminDetails: any = {
    "fullName": "sougata pal",
    "email": "sougata@itobuz.com",
    "mobile": 7596815613,
    "city": "kolkata",
    "userpassword": "soupal1234567",
    "role": "SUPER_ADMIN",
    "userVerified": 'true'
  }
  const { method } = req
  await dbConnect()
  switch (method) {
    case 'POST':
      try {
        const getSuperAdminDetails = await UserModel.findOne({ email: superAdminDetails.email }).lean()
        if (getSuperAdminDetails) {
          return res.status(400).json({ success: false, message: 'Super admin already exist' })
        } else {
          let { hash, salt } = generateHash(superAdminDetails.userpassword);
          superAdminDetails.passwordSalt = salt
          superAdminDetails.passwordHash = hash
          const user = await UserModel.create(superAdminDetails)
          res.status(200).json({ success: true, data: user })
        }
      } catch (error) {
        res.status(400).json({ success: false, message: error })
      }
      break
    default:
      res.status(400).json({ success: false })
      break
  }
}