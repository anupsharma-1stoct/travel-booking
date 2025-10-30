import {ObjectId} from "mongodb";
import moment from "moment";

let facility_id = new ObjectId('6391c60f533fd4516a4ce925'); 

export const up = async (db, client) => {
    const facilities = await db.collection('facilities').updateOne({_id: facility_id}, {$set: {
        version: 2,
        versionUpdatedAt: new Date(moment().format("MM/DD/YYYY hh:mm:ss")).getTime()
    }});

    console.log(facilities);
};

export const down = async (db, client) => {
    const facilities = await db.collection('facilities').updateOne({_id: facility_id}, {$unset: {
        version: null,
        versionUpdatedAt: null
    }});
};
