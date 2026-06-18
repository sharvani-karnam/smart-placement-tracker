import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  role: { type: String, required: true },
  package: { type: String, required: true }, // CTC info
  eligibility: { type: String, required: true }, // e.g. "CGPA > 7.5, No Active Backlogs"
  details: { type: String, default: '' }, // Job description details
  deadline: { type: String, required: true } // Date string
});

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
