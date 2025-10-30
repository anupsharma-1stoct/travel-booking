import {ObjectId} from "mongodb";
import moment from "moment";

let booking_id = new ObjectId('63930df3293eedfc6db78c6e'); 

export const up = async (db, client) => {
    const booking = await db.collection('bookings').findOne({id: booking_id});
    console.log(booking);
    // console.log("booking");
    const bookingSchemaUpdated = await db.collection('bookings').updateOne({_id: booking_id}, {$set: {
        personName: "Virat Kohli",
        version: 2,
        versionUpdatedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime()
    }});

    console.log(bookingSchemaUpdated);
};

export const down = async (db, client) => {
    const bookingSchemaUpdated = await db.collection('bookings').updateOne({_id: booking_id}, {$unset: {
        personName: null,
        version: null,
        versionUpdatedAt: null
    }});
};
