import mongoose from 'mongoose';
// These fields describe one project saved in MongoDB.
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  firstname: { type: String, required: true, trim: true },
  lastname: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  completion: { type: Date, required: true },
  description: { type: String, required: true }
});
export default mongoose.model('Project', projectSchema, 'projects');
