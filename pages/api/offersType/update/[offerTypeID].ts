import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../../utils/mongodb";
import { ObjectId } from "mongodb";
import { authUser } from "../../middleware/authUser";
import userRoleAccess from "../../decorator/userRoleAccess";
import { PriviledgeList } from "../../const/priviledges";
import userCapabilitiesAccess from "../../decorator/userCapabilitiesAccess";
import OfferTypeModel from "../../../../models/offersType.model";
import offersTypeEntrySchema from "../../../../schema/offersTypeEntrySchema";

const updateOfferType = async function (req: NextApiRequest, res: NextApiResponse) {
  const { offerTypeID }: any = req.query;
  const { method } = req
  await dbConnect()
  if (ObjectId.isValid(offerTypeID)) {
    const { title, description, offerCategoryDetails } = req.body
    const offer_type_id = new ObjectId(offerTypeID);
    const validationError: any = offersTypeEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError })
    } else {
      switch (method) {
        case 'PUT':
          try {
            const authUserDetails = await authUser(req)
            if (authUserDetails.status === true) {
              const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
              if (roleDetails.status) {
                const capabilities: any = PriviledgeList.OFFERSTYPE.CAPABILITIES.EDIT
                const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
                if (userCapabilities.status === true) {
                  let offers_type_slug = '';
                  if (title) {
                    const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                    const uniqueSuffix = Math.round(Math.random() * 1E9);
                    offers_type_slug = slug + '-' + uniqueSuffix;
                  }
                  const offerTypeUpdated = await OfferTypeModel.updateOne({ _id: offer_type_id, isDeleted: false }, { $set: { title: title, description: description, offers_type_slug: offers_type_slug, offer_category_details: offerCategoryDetails } });
                  if (offerTypeUpdated.acknowledged === true && offerTypeUpdated.modifiedCount === 1 && offerTypeUpdated.matchedCount === 1) {
                    return res.status(200).json({ success: true, message: `Offer type with id '${offer_type_id}' is updated successfully!`, data: offerTypeUpdated });
                  } else if (offerTypeUpdated.acknowledged === true && offerTypeUpdated.modifiedCount === 0 && offerTypeUpdated.matchedCount === 1) {
                    return res.status(400).json({ success: false, message: `No changes are made to the facility with id '${offer_type_id}'`, data: offerTypeUpdated });
                  } else {
                    return res.status(400).json({ success: false, message: `Offer type with id '${offer_type_id}' doesn't exist!` });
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
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid offer type id" })
  }
}
export default updateOfferType