import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../../utils/mongodb";
import { ObjectId } from "mongodb";
import { authUser } from "../../middleware/authUser";
import userRoleAccess from "../../decorator/userRoleAccess";
import { PriviledgeList } from "../../const/priviledges";
import userCapabilitiesAccess from "../../decorator/userCapabilitiesAccess";
import OfferModel from "../../../../models/offers.model";
import moment from "moment";

const deleteOffer = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  await dbConnect()
  const { offerID }: any = req.query;
  if (ObjectId.isValid(offerID)) {
    const offer_id = new ObjectId(offerID);
    switch (method) {
      case 'DELETE':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.OFFERS.CAPABILITIES.DELETE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const offersDeleted = await OfferModel.findOneAndUpdate({ _id: offer_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });
                if (offersDeleted) {
                  return res.status(200).json({ success: true, message: `Offer with id '${offer_id}' is deleted successfully!`, data: offersDeleted });
                } else {
                  return res.status(200).json({ success: false, message: `Offer with id '${offer_id}' doesn't exist!` });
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
        return res.status(400).json({ success: false })
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid offer id" })
  }
}
export default deleteOffer