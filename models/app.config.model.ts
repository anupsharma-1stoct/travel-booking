import { model, models, Schema } from "mongoose";

const AppConfigSchema: Schema = new Schema({
  AdminEmailId: {
    type: String,
    required: [true, 'This field is require'],
    unique: true,
    trim: true,
    maxLength: [40, "Email cannot be greater than 40 characters"]
  },
  type: {
    type: String,
    required: [true, 'This field is require'],
  }
})
const AppConfigModel = models['Appconfig'] || model('Appconfig', AppConfigSchema);

export default AppConfigModel