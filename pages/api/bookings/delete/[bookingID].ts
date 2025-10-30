import { NextApiRequest, NextApiResponse } from 'next';
import { Bookings } from '../../../../models/bookings';
import { ObjectId } from "mongodb";
import dbConnect from '../../../../utils/mongodb';
import moment from "moment";

const bookingDelete = async function (req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();
  const { bookingID }: any = req.query;
  if (ObjectId.isValid(bookingID)) {
    const { method } = req;
    let booking_id = new ObjectId(bookingID);
    if (method === "DELETE") {
      let bookingDeleted = await Bookings.findOneAndUpdate({ _id: booking_id, isDeleted: false }, { isDeleted: true, deletedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime() }, { new: true });

      if (bookingDeleted) {
        res.status(200).json({ success: true, message: `Booking with id '${booking_id}' is trashed successfully!`, data: bookingDeleted });
      } else {
        res.status(400).json({ success: false, message: `Booking with id '${bookingID}' doesn't exist!` });
      }
    }
    else {
      res.status(400).json({ success: false, message: "Wrong request method!" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid booking id" })
  }
}
export default bookingDelete