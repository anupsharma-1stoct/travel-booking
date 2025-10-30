import { NextApiRequest, NextApiResponse } from 'next';
import { TourType } from '../../../../models/tourType';
import dbConnect from '../../../../utils/mongodb';
import { ObjectId } from "mongodb";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const tourTypeDetails = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { tourTypeID }: any = req.query;
  if (ObjectId.isValid(tourTypeID)) {
    switch (method) {
      case 'GET':
        try {
          const authUserDetails = await authUser(req)
          const { tourTypeID }: any = req.query;
          let tourType_id = new ObjectId(tourTypeID);
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TOURTYPES.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const tourType = await TourType.findOne({ _id: tourType_id, isDeleted: false });
                if (tourType) {
                  return res.status(200).json({ success: true, message: "TourType details:- ", data: tourType });
                } else {
                  return res.status(400).json({ success: false, message: `TourType with id '${tourType_id}' is not Found!` });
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
    return res.status(400).json({ success: false, message: "Invalid tour type id" })
  }
}
export default tourTypeDetails