import { model, models, Schema } from "mongoose";

const RolesSchema: Schema = new Schema(
  {
    name: String,
    title: { type: String, unique: true },
    priviledge: [Number],
  },
  {
    timestamps: true,
  }
)

const RolesModel = models['Role'] || model('Role', RolesSchema);

export default RolesModel