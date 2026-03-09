import mongoose from 'mongoose';
export const connectDB=async()=>{
    try {
  
//const test="mongodb://localhost:27017/Kora"
      const conn = await mongoose.connect(process.env.MONGO); ;
        console.log(`MongoDB connected: ${conn.connection.host}`)
    }catch(error){
                console.log(`MongoDB connected error: ${error}`);


    }
}
