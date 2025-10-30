import type { NextApiRequest, NextApiResponse } from 'next';
import { TravelStyles } from '../../../models/travelStyles';
import travelStylesEntrySchema from '../../../schema/travelStylesEntrySchema';
import dbConnect from '../../../utils/mongodb';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import userRoleAccess from '../decorator/userRoleAccess';
import { authUser } from '../middleware/authUser';

const travelStyleEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const { title } = req.body;
  const validationError: any = travelStylesEntrySchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    switch (method) {
      case 'POST':
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRAVELSTYLES.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                let trip_travel_style_slug = '';
                if (title) {
                  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                  const uniqueSuffix = Math.round(Math.random() * 1E9);
                  trip_travel_style_slug = slug + '-' + uniqueSuffix;
                }
                const newTravelStyles = new TravelStyles({
                  title, trip_travel_style_slug
                });
                const travelStylesAdded = await newTravelStyles.save();
                return res.status(200).json({ success: true, data: travelStylesAdded })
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
        return res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  }
}
export default travelStyleEntry