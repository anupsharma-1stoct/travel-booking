import type { NextApiRequest, NextApiResponse } from 'next';
import { ExtraCharges } from '../../../../models/extraCharges';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';

const deleteExtraCharge = async function (req: NextApiRequest, res: NextApiResponse) {
  const { extraChargeID }: any = req.query;
  const { method } = req;
  if (ObjectId.isValid(extraChargeID)) {
    try {
      await dbConnect();
      let extraCharge_id = new ObjectId(extraChargeID);
      if (method === "DELETE") {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.EXTRACHARGES.CAPABILITIES.DELETE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let extraChargeDeleted = await ExtraCharges.findOneAndUpdate({ _id: extraCharge_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
              if (extraChargeDeleted) {
                return res.status(200).json({ success: true, message: `ExtraCharge with id '${extraCharge_id}' is deleted successfully!`, data: extraChargeDeleted });
              } else {
                return res.status(400).json({ success: false, message: `ExtraCharge with id '${extraCharge_id}' doesn't exist!` });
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
  } else {
    return res.status(400).json({ success: false, message: "Invalid extra charges id" })
  }
}
export default deleteExtraCharge