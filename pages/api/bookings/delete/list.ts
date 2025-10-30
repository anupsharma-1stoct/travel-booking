import { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../../models/bookings';
import dbConnect from '../../../../utils/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  const { method } = req;

  switch (method) {
    case 'GET':
      try {
        const bookings = await Bookings.find({ isDeleted: true });
        if (bookings.length > 0) {
          res.status(200).json({ success: true, message: "All deleted bookings list:- ", data: bookings });
        } else {
          res.status(200).json({ success: false, message: "Found nothing!" });
        }
      } catch (error) {
        res.status(400).json({ success: false, error: error });
      }
      break

    default:
      res.status(500).json({ success: false, message: "Wrong request method!" });
      break
  }

}