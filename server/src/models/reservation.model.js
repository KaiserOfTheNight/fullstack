import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  stadium: { type: mongoose.Schema.Types.ObjectId, ref: 'Stadium' },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  numPlayers:Number,
  fullName: { type: String },     
  telephone: { type: String },
  paymentSessionId: { type: String, unique: true, sparse: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled',"rejected"],
    default: 'pending'
  }
}, { timestamps: true });
const Reservation = mongoose.model('Reservation', reservationSchema);
export default Reservation
 
