import { NextApiRequest, NextApiResponse } from "next";
import nextConnect from "next-connect";
import UserModel from "../../../models/user.model";
import dbConnect from "../../../utils/mongodb";
import { authUser } from "../middleware/authUser";
import { ObjectId } from "mongodb";
import cloudinaryUpload from '../imageServices/cloudinaryUpload';
import dataUri from '../imageServices/data-uri';
import upload from '../imageServices/multer';
import { Trips } from "../../../models/trips";
import imageUploadSchema from "../../../schema/imageUploadSchema";

export const config = {
  api: {
    bodyParser: false, // Disallow body parsing, consume as stream
  },
};

const singleUpload = upload.single('image');


const singleUploadCtrl = (req: any, res: any, next: () => void) => {
  singleUpload(req, res, (error) => {
    if (error) {
      return res.status(400).send({ message: error });
    }
    next();
  })
}
const apiRoute = nextConnect({
  onError(error, req: NextApiRequest, res: NextApiResponse) {
    res.status(501).json({ error: error.message });
  },
  onNoMatch(req: NextApiRequest, res: NextApiResponse) {
    res.status(405).json({ error: `Method '${req.method}' Not Allowed` });
  },
});

apiRoute.use(singleUploadCtrl);

apiRoute.post(async (req: any, res: any) => {
  const validationError: any = imageUploadSchema.validate(req.body, {
    abortEarly: false
  });
  if (validationError.error) {
    return res.status(400).json({ success: false, message: validationError.error })
  } else {
    await dbConnect();
    try {
      const authUserDetails = await authUser(req)
      if (authUserDetails.status === true) {
        console.log(req.file);

        if (!req.file) {
          return res.status(400).json({ message: 'Please select an image...' });
        } else {
          try {
            if (req.body.type === 'Trip') {
              if (req.body.tripId) {
                if (ObjectId.isValid(req.body.tripId)) {
                  const tripExists = await Trips.findOne({ _id: req.body.tripId });
                  console.log({ tripExists });

                  if (!tripExists) {
                    return res.status(400).json({ success: false, message: 'No trips found' })
                  }
                } else {
                  return res.status(400).json({ success: false, message: "Invalid trip id" })
                }
              } else {
                return res.status(400).json({ success: false, message: 'Please provide trip id' })
              }
            } else if (req.body.type === 'User') {
              if (req.headers.userId) {
                const userExists = await UserModel.findOne({ _id: req.headers.userId });
                console.log({ userExists });

                if (!userExists) {
                  return res.status(400).json({ success: false, message: 'No user found' })
                }
              } else {
                return res.status(400).json({ success: false, message: 'Login user id does not exist' })
              }
            } else {
              return res.status(400).json({ success: false, message: 'Please provide correct type name' })
            }
            const file64 = dataUri(req.file);
            const uploadResult = await cloudinaryUpload(file64.content);

            console.log({ uploadResult });
            if (uploadResult.public_id) {
              let updateDetails
              if (req.body.type === 'User') {
                // updateDetails = await UserModel.updateOne(
                //   { _id: req.headers.userId },
                //   {
                //     $set: {
                //       imagePath: uploadResult.url,
                //       imagePublicId: uploadResult.public_id
                //     }
                //   },
                //   { upsert: true }
                // );

                await UserModel.findOneAndUpdate({ _id: req.headers.userId }, {
                  $push: {
                    imagePath: uploadResult.url,
                    imagePublicId: uploadResult.public_id
                  },

                  new: true,
                  useFindAndModify: false
                });

                updateDetails = await UserModel.findOne({ _id: req.headers.userId });
              } else if (req.body.type === 'Trip') {
                // updateDetails = await Trips.updateOne(
                //   { _id: req.body.tripId },
                //   {
                //     $set: {
                //       imagePath: uploadResult.url,
                //       imagePublicId: uploadResult.public_id
                //     }
                //   },
                //   { upsert: true }
                // );

                await Trips.findOneAndUpdate({ _id: req.body.tripId }, {
                  $push: {
                    imagePath: uploadResult.url,
                    imagePublicId: uploadResult.public_id
                  },

                  new: true,
                  useFindAndModify: false
                });

                updateDetails = await Trips.findOne({ _id: req.body.tripId });

                console.log(
                  { _id: req.body.tripId },
                  {
                    $set: {
                      imagePath: uploadResult.url,
                      imagePublicId: uploadResult.public_id
                    }
                  },
                  { upsert: true }
                );
              }

              return res.status(200).json({
                message: 'image uploaded successfully!', data: {
                  uploadedImageDetails: updateDetails
                }
              });
            } else {
              return res.status(400).json({ success: false, message: 'Image upload fail' })
            }
          } catch (error) {
            return res.status(400).json({ success: false, message: error })
          }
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
})
export default apiRoute