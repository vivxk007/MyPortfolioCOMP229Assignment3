import mongoose from 'mongoose';
import Project from '../models/project.model.js';

// Get all the project records from MongoDB.
export async function list(req, res) {
  // Regular-user reads exclude the submitter's details.
  const fields = req.user.role === 'admin' ? '' : 'title completion description';
  try {
    const records = await Project.find().select(fields);
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Could not load records' });
  }
}

// Find one record using the ID in the URL.
export async function read(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  const fields = req.user.role === 'admin' ? '' : 'title completion description';
  try {
    const record = await Project.findById(req.params.id).select(fields);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Could not find record' });
  }
}

// Save a new record using the information sent in the request.
export async function create(req, res) {
  try {
    const record = new Project(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: 'Enter a title, name, valid email, completion date and description' });
  }
}

// Change an existing record and return the new information.
export async function update(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  try {
    const record = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(400).json({ error: 'Enter a title, name, valid email, completion date and description' });
  }
}

// Delete one record using its ID.
export async function remove(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  try {
    const record = await Project.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Could not delete record' });
  }
}

// Remove every record from this collection.
export async function removeAll(req, res) {
  try {
    const result = await Project.deleteMany({});
    res.json({ message: `${result.deletedCount} records deleted` });
  } catch (error) {
    res.status(500).json({ error: 'Could not delete records' });
  }
}
