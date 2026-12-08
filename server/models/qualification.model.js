import mongoose from 'mongoose';
// These fields describe one qualification saved in MongoDB.
const qualificationSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  firstname: { type: String, required: true, trim: true },
  lastname: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  completion: { type: Date, required: true },
  description: { type: String, required: true }
});
export default mongoose.model('Qualification', qualificationSchema, 'qualifications');
