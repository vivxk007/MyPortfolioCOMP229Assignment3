import mongoose from 'mongoose';
// This describes the information saved from the Contact page.
const contactSchema = new mongoose.Schema({
  firstname: { type: String, required: true, trim: true },
  lastname: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  contactNumber: { type: String, trim: true },
  message: { type: String, trim: true }
});
export default mongoose.model('Contact', contactSchema, 'contacts');
