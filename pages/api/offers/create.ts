import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "../../../utils/mongodb";
import { PriviledgeList } from "../const/priviledges";
import userCapabilitiesAccess from "../decorator/userCapabilitiesAccess";
import userRoleAccess from "../decorator/userRoleAccess";
import { authUser } from "../middleware/authUser";
import { ObjectId } from 'mongodb';
import { Trips } from "../../../models/trips";
import OfferModel from "../../../models/offers.model";
import OfferTypeModel from "../../../models/offersType.model";
import offerEntrySchema from "../../../schema/offersEntrySchema";

const offerEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { title, tripId, description, offerTypeId } = req.body
  const trip_id = new ObjectId(tripId);
  const validationError: any = offerEntrySchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.OFFERS.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const tripExists = await Trips.findOne({ _id: trip_id });
                const offerTypeSlugExists = await OfferTypeModel.findOne({ _id: offerTypeId }).lean()
                if (tripExists === null) {
                  return res.status(400).json({ success: false, message: `Invalid trip id: '${trip_id}'!` });
                }
                if (offerTypeSlugExists === null) {
                  return res.status(400).json({ success: false, message: `Slug does not exists!` });
                }
                const offers = new OfferModel({
                  title: title,
                  trip_id: trip_id,
                  description: description,
                  offer_type_id: offerTypeSlugExists.offers_type_slug
                });
                const offerEntry = await offers.save();
                return res.status(200).json({ success: true, data: offerEntry })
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
            if (error.code === 11000) {
              return res.status(400).json({ success: false, error: `${Object.keys(error.keyPattern)} already exists.please give different ${Object.keys(error.keyPattern)}` })
            } else {
              return res.status(400).json({ success: false, error: error })
            }
          }
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}
export default offerEntry