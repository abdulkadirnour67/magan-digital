require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { Admin, Package, SiteContent } = require('./models');
const siteContentDefaults = require('./site-content-defaults');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Login required' });
  try { req.admin = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: 'Invalid or expired session' }); }
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/site-content', async (_req, res) => {
  const saved = await SiteContent.findOne({ key: 'main' }).lean();
  const sections = saved?.sections || {};
  res.json(Object.fromEntries(Object.entries(siteContentDefaults).map(([name, defaults]) => [
    name,
    { ...defaults, ...(sections[name] || {}) }
  ])));
});

app.put('/api/site-content/:section', auth, async (req, res) => {
  const { section } = req.params;
  const defaults = siteContentDefaults[section];
  const values = req.body?.values;
  if (!defaults || !values || typeof values !== 'object' || Array.isArray(values)) {
    return res.status(400).json({ message: 'Invalid site content section' });
  }

  const clean = {};
  for (const [field, fallback] of Object.entries(defaults)) {
    const value = values[field];
    if (!value || typeof value !== 'object') continue;
    if (Array.isArray(fallback.en)) {
      clean[field] = {
        en: (Array.isArray(value.en) ? value.en : fallback.en).slice(0, 30).map(item => String(item).slice(0, 300)),
        so: (Array.isArray(value.so) ? value.so : fallback.so).slice(0, 30).map(item => String(item).slice(0, 300))
      };
    } else {
      clean[field] = {
        en: String(value.en ?? fallback.en).slice(0, 5000),
        so: String(value.so ?? fallback.so).slice(0, 5000)
      };
    }
  }

  const saved = await SiteContent.findOneAndUpdate(
    { key: 'main' },
    { $set: { [`sections.${section}`]: clean } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(saved.sections[section]);
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email: String(email || '').toLowerCase() });
  if (!admin || !(await bcrypt.compare(password || '', admin.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect' });
  }
  const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, admin: { email: admin.email } });
});

app.get('/api/packages', async (_req, res) => res.json(await Package.find().sort({ createdAt: 1 })));
app.post('/api/packages', auth, async (req, res) => res.status(201).json(await Package.create(req.body)));
app.put('/api/packages/:id', auth, async (req, res) => {
  const item = await Package.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) return res.status(404).json({ message: 'Package not found' });
  res.json(item);
});
app.delete('/api/packages/:id', auth, async (req, res) => {
  await Package.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  const exists = await Admin.findOne({ email: process.env.ADMIN_EMAIL?.toLowerCase() });
  if (!exists && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await Admin.create({ email: process.env.ADMIN_EMAIL, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
    console.log(`Admin created: ${process.env.ADMIN_EMAIL}`);
  }
  app.listen(process.env.PORT || 5000, () => console.log(`API running on http://localhost:${process.env.PORT || 5000}`));
}
start().catch(error => { console.error(error); process.exit(1); });
