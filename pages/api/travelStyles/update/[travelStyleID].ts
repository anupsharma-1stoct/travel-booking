import type { NextApiRequest, NextApiResponse } from 'next';
import { TravelStyles } from '../../../../models/travelStyles';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import travelStylesEntrySchema from '../../../../schema/travelStylesEntrySchema';

const travelStyleUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  const { title } = req.body;
  const { method } = req;
  const { travelStyleID }: any = req.query;
  if (ObjectId.isValid(travelStyleID)) {
    const validationErrorPost: any = travelStylesEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      if (method === "PUT") {
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.TRAVELSTYLES.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const travelStyle_id = new ObjectId(travelStyleID);
                const travelStylesExists = await TravelStyles.findOne({ _id: travelStyle_id, isDeleted: false });
                if (!travelStylesExists) {
                  return res.status(200).json({ success: false, message: `TravelStyles with id '${travelStyle_id}' doesn't exist!` });
                } else {
                  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                  const uniqueSuffix = Math.round(Math.random() * 1E9);
                  let trip_travel_style_slug = slug + '-' + uniqueSuffix;

                  let travelStyleUpdated = await TravelStyles.updateOne({ _id: travelStyle_id, isDeleted: false }, { $set: { title, trip_travel_style_slug } });
                  if (travelStyleUpdated.acknowledged === true && travelStyleUpdated.modifiedCount === 1 && travelStyleUpdated.matchedCount === 1) {
                    return res.status(200).json({ success: true, message: `TravelStyle with id '${travelStyle_id}' is updated successfully!`, data: travelStyleUpdated });
                  } else {
                    return res.status(400).json({ success: false, message: `TravelStyle with id '${travelStyle_id}' doesn't exist!`, data: travelStyleUpdated });
                  }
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
      } else {
        return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid travel style id" })
  }
}
export default travelStyleUpdate