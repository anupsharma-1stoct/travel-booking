import type { NextApiRequest, NextApiResponse } from 'next';
import { TravelStyles } from '../../../../models/travelStyles';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const travelStylesDelete = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { travelStyleID }: any = req.query;
  const { method } = req;
  if (ObjectId.isValid(travelStyleID)) {
    const travelStyle_id = new ObjectId(travelStyleID);
    if (method === "DELETE") {
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.TRAVELSTYLES.CAPABILITIES.DELETE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let travelStyleDeleted = await TravelStyles.findOneAndUpdate({ _id: travelStyle_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
              if (travelStyleDeleted) {
                return res.status(200).json({ success: true, message: `TravelStyle with id '${travelStyle_id}' is deleted successfully!`, data: travelStyleDeleted });
              } else {
                return res.status(400).json({ success: false, message: `TravelStyle with id '${travelStyle_id}' doesn't exist!` });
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
    } else {
      return res.status(400).json({ success: false, message: "HTTP request method error!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid travel styles id" })
  }
}
export default travelStylesDelete