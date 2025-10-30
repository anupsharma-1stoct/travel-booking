import type { NextApiRequest, NextApiResponse } from 'next';
import { ExtraCharges } from '../../../../models/extraCharges';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import { authUser } from '../../middleware/authUser';
import userRoleAccess from '../../decorator/userRoleAccess';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import extraChargesEntrySchema from '../../../../schema/extraChargesEntrySchema';

const updateExtraCharge = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { extraChargeID }: any = req.query;
  if (ObjectId.isValid(extraChargeID)) {
    const { title, price } = req.body;
    const { method } = req;
    const validationErrorPost: any = extraChargesEntrySchema.validate(req.body, {
      abortEarly: false
    });
    if (validationErrorPost.error) {
      return res.status(400).json({ success: false, message: validationErrorPost.error })
    } else {
      let extraCharge_id = new ObjectId(extraChargeID);
      if (method === "PUT") {
        try {
          const authUserDetails = await authUser(req)
          if (authUserDetails.status === true) {
            const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.EXTRACHARGES.CAPABILITIES.EDIT
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const extraChargesExists = await ExtraCharges.findOne({ _id: extraCharge_id, isDeleted: false });
                if (!extraChargesExists) {
                  return res.status(200).json({ success: false, message: `ExtraCharges with id '${extraCharge_id}' doesn't exist!` });
                } else {
                  let extra_charges_slug = '';
                  if (title) {
                    let slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                    let uniqueSuffix = Math.round(Math.random() * 1E9);
                    extra_charges_slug = slug + '-' + uniqueSuffix;
                  }

                  let extraChargeUpdated = await ExtraCharges.updateOne({ _id: extraCharge_id, isDeleted: false }, { $set: { title, price, extra_charges_slug } });
                  if (extraChargeUpdated.acknowledged === true && extraChargeUpdated.modifiedCount === 1 && extraChargeUpdated.matchedCount === 1) {
                    return res.status(200).json({ success: true, message: `ExtraCharge with id '${extraCharge_id}' is updated successfully!`, data: extraChargeUpdated });
                  } else if (extraChargeUpdated.acknowledged === true && extraChargeUpdated.modifiedCount === 0 && extraChargeUpdated.matchedCount === 1) {
                    return res.status(400).json({ success: false, message: `No changes are made to the ExtraCharge with id '${extraCharge_id}'`, data: extraChargeUpdated });
                  } else {
                    return res.status(400).json({ success: false, message: `ExtraCharge with id '${extraCharge_id}' doesn't exist!` });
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
    return res.status(400).json({ success: false, message: "Invalid extra charges id" })
  }
}
export default updateExtraCharge