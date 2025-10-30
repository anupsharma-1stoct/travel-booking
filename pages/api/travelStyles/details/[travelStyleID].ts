import type { NextApiRequest, NextApiResponse } from 'next';
import { TravelStyles } from '../../../../models/travelStyles';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const travelStyleDetails = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { travelStyleID }: any = req.query;
  if (ObjectId.isValid(travelStyleID)) {
    switch (method) {
      case 'GET':
        try {
          const travelStyle_id = new ObjectId(travelStyleID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRAVELSTYLES.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const travelStyle = await TravelStyles.findOne({ _id: travelStyle_id, isDeleted: false });
                if (travelStyle) {
                  return res.status(200).json({ success: true, message: "TravelStyle details:- ", data: travelStyle });
                } else {
                  return res.status(400).json({ success: false, message: `TravelStyle with id '${travelStyle_id}' is not Found!` });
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
            return res.status(error.statusCode).json({ success: false, error: error })
          } else {
            return res.status(400).json({ success: false, error: error })
          }
        }
      default:
        return res.status(500).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid travel styles id" })
  }
}
export default travelStyleDetails