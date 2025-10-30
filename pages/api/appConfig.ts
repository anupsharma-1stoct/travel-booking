import { NextApiRequest, NextApiResponse } from "next";
import AppConfigModel from "../../models/app.config.model";
import appConfigCrudSchema from "../../schema/appConfigSchema";
import dbConnect from "../../utils/mongodb";

export default async function AppConfigEntry(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req
  const AdminEmailId = req.body.AdminEmailId
  const validationError: any = appConfigCrudSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect()
    switch (method) {
      case 'POST':
        try {
          const getAdminEmailDetails = await AppConfigModel.findOne({ AdminEmailId: AdminEmailId }).lean()
          if (getAdminEmailDetails) {
            return res.status(400).json({ success: false, message: 'This email already exist' })
          } else {
            const appConfigEntryDetails = await AppConfigModel.create(req.body)
            if (appConfigEntryDetails._id) {
              return res.status(200).json({ success: true, message: "Successfully added app config data" })
            } else {
              return res.status(400).json({ success: false, message: "App config details not added" })
            }
          }
        } catch (error) {
          return res.status(400).json({ success: false, message: error })
        }
      default:
        return res.status(400).json({ success: false })
    }
  }
}