import mongoose from 'mongoose';

const stadiumSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  address: String,
  latitude: Number,
  longitude: Number,
  image: String,
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  pricePerHour: Number,
  numTer:{type:Number,
    required:true
  },
}, { timestamps: true });

export default mongoose.model('Stadium', stadiumSchema);
