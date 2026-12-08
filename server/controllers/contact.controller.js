import mongoose from 'mongoose';
import Contact from '../models/contact.model.js';

// Get all the contact records from MongoDB.
export async function list(req, res) {
  try {
    const records = await Contact.find();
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
  try {
    const record = await Contact.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Could not find record' });
  }
}

// Save a new record using the information sent in the request.
export async function create(req, res) {
  try {
    const record = new Contact(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: 'Enter a first name, last name and valid email address' });
  }
}

// Change an existing record and return the new information.
export async function update(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  try {
    const record = await Contact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (error) {
    res.status(400).json({ error: 'Enter a first name, last name and valid email address' });
  }
}

// Delete one record using its ID.
export async function remove(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  try {
    const record = await Contact.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Could not delete record' });
  }
}

// Remove every record from this collection.
export async function removeAll(req, res) {
  try {
    const result = await Contact.deleteMany({});
    res.json({ message: `${result.deletedCount} records deleted` });
  } catch (error) {
    res.status(500).json({ error: 'Could not delete records' });
  }
}
