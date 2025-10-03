import mongoose from "mongoose"

const ExhibitorSchema = new mongoose.Schema({
  companyName: { type: String },
  name: { type: String }, // for compatibility with 'name'
  category: { type: String, required: true },
  contact: { type: String, required: true },
  website: { type: String, required: true },
  services: { type: String, alias: 'Services' }
})

const Exhibitor = mongoose.models.Exhibitor || mongoose.model("Exhibitor", ExhibitorSchema)
export default Exhibitor
