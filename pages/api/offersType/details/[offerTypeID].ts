import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../../utils/mongodb";
import { ObjectId } from "mongodb";
import { authUser } from "../../middleware/authUser";
import userRoleAccess from "../../decorator/userRoleAccess";
import { PriviledgeList } from "../../const/priviledges";
import userCapabilitiesAccess from "../../decorator/userCapabilitiesAccess";
import OfferTypeModel from "../../../../models/offersType.model";

const offerTypeDetailsById = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  await dbConnect()
  const { offerTypeID }: any = req.query;
  if (ObjectId.isValid(offerTypeID)) {
    switch (method) {
      case 'GET':
        try {
          const offer_type_id = new ObjectId(offerTypeID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.OFFERSTYPE.CAPABILITIES.VIEW
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const singleOfferTypeDetails = await OfferTypeModel.find({ _id: offer_type_id, isDeleted: false });
                if (singleOfferTypeDetails.length > 0) {
                  return res.status(200).json({ success: true, message: "Offer type details:- ", data: singleOfferTypeDetails });
                } else {
                  return res.status(400).json({ success: false, message: `Offer type with id '${offer_type_id}' is not Found!` });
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
    return res.status(400).json({ success: false, message: "Invalid offer type id" })
  }
}
export default offerTypeDetailsById