import type { NextApiRequest, NextApiResponse } from 'next';
import { ExtraCharges } from '../../../../models/extraCharges';
import dbConnect from '../../../../utils/mongodb';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import userRoleAccess from '../../decorator/userRoleAccess';
import { authUser } from '../../middleware/authUser';

export default async function listTrashedExtraCharges(req: NextApiRequest, res: NextApiResponse) {
  try {
    await dbConnect();
    const { method } = req;
    if (method === 'GET') {
      const authUserDetails = await authUser(req)
      if (authUserDetails.status === true) {
        const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
        if (roleDetails.status) {
          const capabilities: any = PriviledgeList.EXTRACHARGES.CAPABILITIES.VIEW
          const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
          if (userCapabilities.status === true) {
            const extraChargesList = await ExtraCharges.find({ isDeleted: true });
            if (extraChargesList) {
              return res.status(200).json({ success: true, totalRecords: extraChargesList.length, message: "All trashed ExtraCharges list:- ", data: extraChargesList });
            } else {
              return res.status(200).json({ success: false, message: "Found nothing...!" });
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
    } else {
      return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  } catch (error: any) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error })
    } else {
      return res.status(400).json({ success: false, error: error })
    }
  }
}