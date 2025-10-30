import type { NextApiRequest, NextApiResponse } from 'next';
import { Facilities } from '../../../../models/facilities';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import { PriviledgeList } from '../../const/priviledges';
import facilityEntrySchema from '../../../../schema/facilityEntrySchema';

const facilityUpdate = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { facilityID }: any = req.query;
  if (ObjectId.isValid(facilityID)) {
    const { title } = req.body;
    const { method } = req;
    const validationErrorPost: any = facilityEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      if (method === "PUT") {
        try {
          let facility_id = new ObjectId(facilityID);
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.FACILITIES.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                let trip_facilities_slug = '';
                if (title) {
                  const slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                  const uniqueSuffix = Math.round(Math.random() * 1E9);
                  trip_facilities_slug = slug + '-' + uniqueSuffix;
                }
                let facilityUpdated = await Facilities.updateOne({ _id: facility_id, isDeleted: false }, { $set: { title, trip_facilities_slug } });
                if (facilityUpdated.acknowledged === true && facilityUpdated.modifiedCount === 1 && facilityUpdated.matchedCount === 1) {
                  return res.status(200).json({ success: true, message: `Facility with id '${facility_id}' is updated successfully!`, data: facilityUpdated });
                } else if (facilityUpdated.acknowledged === true && facilityUpdated.modifiedCount === 0 && facilityUpdated.matchedCount === 1) {
                  return res.status(400).json({ success: false, message: `No changes are made to the facility with id '${facility_id}'`, data: facilityUpdated });
                } else {
                  return res.status(400).json({ success: false, message: `Facility with id '${facility_id}' doesn't exist!` });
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
      }
      else {
        return res.status(400).json({ success: false, message: "Wrong request method!" });
      }
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid facility id" })
  }
}
export default facilityUpdate