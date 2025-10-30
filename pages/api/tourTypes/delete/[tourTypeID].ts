import { NextApiRequest, NextApiResponse } from 'next';
import { TourType } from '../../../../models/tourType';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const tourTypeDelete = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { tourTypeID }: any = req.query;
  const { method } = req;
  if (ObjectId.isValid(tourTypeID)) {
    let tourType_id = new ObjectId(tourTypeID);
    if (method === "DELETE") {
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.TOURTYPES.CAPABILITIES.DELETE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let tourTypeDeleted = await TourType.findOneAndUpdate({ _id: tourType_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
              if (tourTypeDeleted) {
                return res.status(200).json({ success: true, message: `TourType with id '${tourType_id}' is deleted successfully!`, data: tourTypeDeleted });
              } else {
                return res.status(400).json({ success: false, message: `TourType with id '${tourType_id}' doesn't exist!` });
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
    }
    else {
      return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid tour type id" })
  }
}
export default tourTypeDelete