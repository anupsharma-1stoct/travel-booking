import type { NextApiRequest, NextApiResponse } from 'next';
import { ContactForm } from '../../../models/contactForm';
import contactEntrySchema from '../../../schema/contactEntrySchema';
import dbConnect from '../../../utils/mongodb';
import { PriviledgeList } from '../const/priviledges';
import userCapabilitiesAccess from '../decorator/userCapabilitiesAccess';
import userRoleAccess from '../decorator/userRoleAccess';
import { authUser } from '../middleware/authUser';

const contactEntry = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { method } = req;
  const validationError: any = contactEntrySchema.validate(req.body, {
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
            const roleDetails = await userRoleAccess(['MANAGER', 'USER'], req.headers.userId)
            if (roleDetails.status) {
              const capabilities: any = PriviledgeList.CONTACTFORM.CAPABILITIES.CREATE
              const userCapabilities = await userCapabilitiesAccess(capabilities, roleDetails.role)
              if (userCapabilities.status === true) {
                const { firstName, lastName, email, mobile, message } = req.body;
                const userEmailExists = await ContactForm.findOne({ email });
                const userMobileExists = await ContactForm.findOne({ mobile });
                if (userEmailExists) {
                  return res.status(200).json({ success: false, message: "Email already exists!" })
                } else if (userMobileExists) {
                  return res.status(200).json({ success: false, message: "Mobile already exists!" })
                } else {
                  const newContactForm = new ContactForm({
                    firstName, lastName, email, mobile, message
                  });
                  const contactFormCreated = await newContactForm.save();
                  return res.status(201).json({ success: true, message: "Form submitted!", data: contactFormCreated })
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
export default contactEntry