import type { NextApiRequest, NextApiResponse } from 'next';
import { ContactForm } from '../../../../models/contactForm';
import dbConnect from '../../../../utils/mongodb';
import { PriviledgeList } from '../../const/priviledges';
import userCapabilitiesAccess from '../../decorator/userCapabilitiesAccess';
import userRoleAccess from '../../decorator/userRoleAccess';
import { authUser } from '../../middleware/authUser';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  switch (method) {
    case 'GET':
      try {
        const authUserDetails = await authUser(req)
        if (authUserDetails.status === true) {
          const roleDetails = await userRoleAccess(['SUPER_ADMIN', 'MANAGER'], req.headers.userId)
          if (roleDetails.status) {
            const capabilities: any = PriviledgeList.CONTACTFORM.CAPABILITIES.VIEW
            const userCapabilities = await userCapabilitiesAccess(capabilities, ['SUPER_ADMIN', 'MANAGER'])
            if (userCapabilities.status === true) {
              const trashedContactForms = await ContactForm.find({ isDeleted: true });
              if (trashedContactForms.length > 0) {
                return res.status(200).json({ success: true, message: "All deleted contactForm list:- ", data: trashedContactForms });
              } else {
                return res.status(200).json({ success: false, message: "Found nothing!" });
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
      return res.status(500).json({ success: false, message: "Wrong request method!" });
  }
}