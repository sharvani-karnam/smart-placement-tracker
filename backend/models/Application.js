import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  companyName: { type: String, required: true },
  role: { type: String, required: true },
  package: { type: String, required: true }, // CTC in LPA (e.g. "8.5 LPA")
  status: { 
    type: String, 
    enum: ['Applied', 'OA Cleared', 'Interview', 'Selected', 'Rejected'], 
    default: 'Applied' 
  },
  applicationDate: { type: String, required: true },
  notes: { type: String, default: '' }
});

export const Application = mongoose.model('Application', applicationSchema);
