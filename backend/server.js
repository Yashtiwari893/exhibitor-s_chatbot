import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const exhibitorSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  contact: { type: String, required: true },
  website: { type: String, required: true },
  Services: [{ type: String, required: true }]
})

const Exhibitor = mongoose.models.Exhibitor || mongoose.model("Exhibitor", exhibitorSchema)

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log("MongoDB connected")
}).catch(err => {
  console.error("MongoDB connection error:", err)
})

app.get("/api/exhibitors", async (req, res) => {
  const query = req.query.query || ""
  try {
    const exhibitors = await Exhibitor.find({
      $or: [
        { companyName: { $regex: query, $options: "i" } },
        { Services: { $elemMatch: { $regex: query, $options: "i" } } }
      ]
    }).limit(3)
    if (!exhibitors.length) {
      return res.json({ message: "Sorry, no exhibitors found" })
    }
    res.json(exhibitors)
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
