import { NextApiRequest, NextApiResponse } from "next";
import OfferTypeModel from "../../../models/offersType.model";
import offersTypeEntrySchema from "../../../schema/offersTypeEntrySchema";
import dbConnect from "../../../utils/mongodb";
import { PriviledgeList } from "../const/priviledges";
import userCapabilitiesAccess from "../decorator/userCapabilitiesAccess";
import userRoleAccess from "../decorator/userRoleAccess";
import { authUser } from "../middleware/authUser";

const offersTypeEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const { title, description, offerCategoryDetails } = req.body
  const validationError: any = offersTypeEntrySchema.validate(req.body, {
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
              const capabilities: any = PriviledgeList.OFFERSTYPE.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                let offers_type_slug = '';
                if (title) {
                  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                  const uniqueSuffix = Math.round(Math.random() * 1E9);
                  offers_type_slug = slug + '-' + uniqueSuffix;
                }
                const offersType = new OfferTypeModel({
                  title: title,
                  offers_type_slug: offers_type_slug,
                  description: description,
                  offer_category_details: (offerCategoryDetails)
                });
                const offerTypeEntry = await offersType.save();
                return res.status(200).json({ success: true, data: offerTypeEntry })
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
export default offersTypeEntry