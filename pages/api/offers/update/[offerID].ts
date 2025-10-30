import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../../utils/mongodb";
import { ObjectId } from "mongodb";
import { authUser } from "../../middleware/authUser";
import userRoleAccess from "../../decorator/userRoleAccess";
import { PriviledgeList } from "../../const/priviledges";
import userCapabilitiesAccess from "../../decorator/userCapabilitiesAccess";
import { Trips } from "../../../../models/trips";
import OfferTypeModel from "../../../../models/offersType.model";
import OfferModel from "../../../../models/offers.model";
import offerEntrySchema from "../../../../schema/offersEntrySchema";

const updateOffer = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect()

  const { method } = req
  const { offerID }: any = req.query;
  if (ObjectId.isValid(offerID)) {
    const validationError: any = offerEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError })
    } else {
      switch (method) {
        case 'PUT':
          try {
            const offer_id = new ObjectId(offerID);
            const { title, tripId, description, offerTypeSlug } = req.body
            const authUserDetails = await authUser(req)
            if (authUserDetails.status === true) {
              const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
              if (roleDetails.status) {
                const capabilities: any = PriviledgeList.OFFERS.CAPABILITIES.EDIT
                const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
                if (userCapabilities.status === true) {
                  const trip_id = new ObjectId(tripId);
                  const tripExists = await Trips.findOne({ _id: trip_id });
                  const offerTypeSlugExists = await OfferTypeModel.findOne({ offer_type_slug: offerTypeSlug }).lean()
                  if (!tripExists) {
                    return res.status(400).json({ success: false, message: `Invalid trip id: '${trip_id}'!` });
                  }
                  if (!offerTypeSlugExists) {
                    return res.status(400).json({ success: false, message: `Slug ${offerTypeSlug} does not exists!` });
                  }
                  const offersUpdated = await OfferModel.updateOne({ _id: offer_id, isDeleted: false }, { $set: { title: title, trip: trip_id, description: description, offer_type_id: offerTypeSlug } });
                  if (offersUpdated.acknowledged == true && offersUpdated.modifiedCount == 1 && offersUpdated.matchedCount == 1) {
                    return res.status(200).json({ success: true, message: `Offers with id '${offer_id}' is updated successfully!`, updatedOffers: offersUpdated });
                  } else if (offersUpdated.acknowledged == true && offersUpdated.modifiedCount == 0 && offersUpdated.matchedCount == 1) {
                    return res.status(400).json({ success: false, message: `No changes are made to the offers with id '${offer_id}'`, data: offersUpdated });
                  } else {
                    return res.status(400).json({ success: false, message: `Offers with id '${offer_id}' doesn't exist!`, data: offersUpdated });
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
              return res.status(error.statusCode).json({ success: false, error: error });
            } else {
              return res.status(400).json({ success: false, error: error })
            }
          }
        default:
          return res.status(400).json({ success: false })
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid offer id" })
  }
}
export default updateOffer