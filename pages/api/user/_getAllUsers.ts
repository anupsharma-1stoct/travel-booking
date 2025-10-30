import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import { NextApiRequest, NextApiResponse } from 'next';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';

export default async function getAllUserDetails(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  await dbConnect()
  switch (method) {
    case 'GET':
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.USER.CAPABILITIES.VIEW
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              const allUsers = await UserModel.find({}).select(['-passwordSalt', '-passwordHash']);
              return res.status(200).json({ success: true, data: allUsers })
            } else {
              return res.status(400).json({ success: false, message: userCapabilities.message })
            }
          } else {
            return res.status(400).json({ success: false, message: roleDetails.message })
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
