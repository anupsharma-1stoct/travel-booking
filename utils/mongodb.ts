import mongoose from 'mongoose';

mongoose.set('strictQuery', false);
const MONGODB_URI = process.env.MONGODB_URI
const MONGODB_DB = process.env.MONGODB_DB;

if (!MONGODB_URI) throw new Error('MONGODB_URI not defined');
if (!MONGODB_DB) throw new Error('MONGODB_DB not defined');

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { Schema: null, conn: null, promise: null }
}

async function dbConnect() {
  try {
    if (cached.conn) return cached.conn;
    if (!cached.promise) {
      cached.promise = mongoose.connect(`${MONGODB_URI}/${MONGODB_DB}`,
        { writeConcern: { w: 'majority', j: true, wtimeout: 1000 } }).then(mongoose => mongoose)
      cached.conn = await cached.promise;
      return cached.conn
    }
  } catch (error) {
    return error
  }
}

export default dbConnect;

