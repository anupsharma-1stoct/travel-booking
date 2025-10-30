import type { NextApiRequest, NextApiResponse } from 'next';
import dbConnect from '../../../utils/mongodb';
import { ExtraCharges } from '../../../models/extraCharges';
import { authUser } from '../middleware/authUser';
import userRoleAccess from '../decorator/userRoleAccess';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import extraChargesEntrySchema from '../../../schema/extraChargesEntrySchema';

const createExtraCharge = async function (req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { title, price } = req.body;
  const validationError: any = extraChargesEntrySchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    try {
      await dbConnect();
      if (method === 'POST') {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.EXTRACHARGES.CAPABILITIES.CREATE
            const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
            if (userCapabilities.status === true) {
              let extra_charges_slug = '';
              if (title) {
                let slug = title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                let uniqueSuffix = Math.round(Math.random() * 1E9);
                extra_charges_slug = slug + '-' + uniqueSuffix;
              }

              const newExtraCharge = new ExtraCharges({
                title,
                price,
                extra_charges_slug
              });
              const newExtraChargesSaved = await newExtraCharge.save();
              return res.status(200).json({ success: true, message: "ExtraCharge successfully created!", data: newExtraChargesSaved });
            } else {
              return res.status(400).json({ success: false, message: userCapabilities.message })
            }
          } else {
            return res.status(400).json({ success: false, message: roleDetails.message })
          }
        } else {
          return res.status(400).json({ success: false, message: authUserDetails.message })
        }
      } else {
        return res.status(400).json({ success: false, error: 'Wrong request method!' })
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
  }
}
export default createExtraCharge