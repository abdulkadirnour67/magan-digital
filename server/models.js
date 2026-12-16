const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
});

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  features: { type: [String], default: [] },
  highlighted: { type: Boolean, default: false },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const siteContentSchema = new mongoose.Schema({
  key: { type: String, default: 'main', unique: true },
  sections: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { timestamps: true });

module.exports = {
  Admin: mongoose.model('Admin', adminSchema),
  Package: mongoose.model('Package', packageSchema),
  SiteContent: mongoose.model('SiteContent', siteContentSchema)
};
