import dbConnect from '../../../utils/mongodb';
import UserModel from '../../../models/user.model'
import { NextApiRequest, NextApiResponse } from 'next';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';

export default async function getAllUserDetails(req: NextApiRequest, res: NextApiResponse, pageNumber: number) {
  try {
    await dbConnect();
    const authUserDetails = await authUser(req)
    if (authUserDetails.status === true) {
      const roleDetails = await userRoleAccess(['SUPER_ADMIN'], req.headers.userId)
      if (roleDetails.status) {
        const capabilities: any = PriviledgeList.USER.CAPABILITIES.VIEW
        const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
        if (userCapabilities.status === true) {
          const limit: number = 2;
          const allUsers = await UserModel.find({}).select(['-passwordSalt', '-passwordHash']).lean();

          const usersPerPage = await UserModel.find({}).select(['-passwordSalt', '-passwordHash']).lean().limit(limit * 1)
            .skip((pageNumber - 1) * limit)
            .exec();

          if (usersPerPage.length > 0) {
            return res.status(200).json({ success: true, totalPages: Math.ceil(allUsers.length / limit), currentPage: pageNumber, data: usersPerPage })
          } else {
            return res.status(400).json({ success: false, message: "Invalid page!" });
          }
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
} 
