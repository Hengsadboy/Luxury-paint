const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Hardcoded Admin Credentials
const ADMIN_CREDENTIALS = {
  email: 'Chhayheng@luxury-paint.com',
  password: 'Heng@1188',
  token: 'aurelia-session-token-xyz'
};

app.use(cors());
app.use(express.json());

// Serve static files from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Helper functions for reading/writing db.json
function readDb() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading DB file:', err);
    return { colors: [], inquiries: [], dealers: [] };
  }
}

function writeDb(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing DB file:', err);
    return false;
  }
}

// Authentication Middleware
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized access. Authentication token missing.' });
  }

  const token = authHeader.split(' ')[1];
  
  if (token !== ADMIN_CREDENTIALS.token) {
    return res.status(401).json({ error: 'Unauthorized access. Invalid or expired token.' });
  }

  next();
}

// Settings Endpoint (Website theme switcher plate)
app.get('/api/settings', (req, res) => {
  const db = readDb();
  if (!db.settings) {
    db.settings = { activeTheme: 'default' };
    writeDb(db);
  }
  res.json(db.settings);
});

app.post('/api/settings', requireAuth, (req, res) => {
  const db = readDb();
  const { activeTheme } = req.body;
  if (!activeTheme) {
    return res.status(400).json({ error: 'activeTheme parameter is required' });
  }
  db.settings = { activeTheme };
  if (writeDb(db)) {
    res.json({ success: true, settings: db.settings });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

// API Endpoints

// 1. Colors endpoints (Public)
app.get('/api/colors', (req, res) => {
  const db = readDb();
  res.json(db.colors);
});

// 2. Inquiries endpoints (Public submission)
app.post('/api/inquiries', (req, res) => {
  const { name, email, phone, projectType, preferredColor, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
  }

  const db = readDb();
  const newInquiry = {
    id: 'inq-' + Date.now(),
    name,
    email,
    phone: phone || '',
    projectType: projectType || 'residential',
    preferredColor: preferredColor || 'None selected',
    message,
    status: 'pending',
    timestamp: new Date().toISOString()
  };

  db.inquiries.push(newInquiry);
  
  if (writeDb(db)) {
    res.status(201).json({ success: true, inquiry: newInquiry });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

// 3. Login endpoint (Public)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
    res.json({
      success: true,
      message: 'Login successful',
      token: ADMIN_CREDENTIALS.token
    });
  } else {
    res.status(401).json({ error: 'Invalid email or password' });
  }
});

// 4. Inquiries endpoints (Protected)
app.get('/api/inquiries', requireAuth, (req, res) => {
  const db = readDb();
  const sortedInquiries = [...db.inquiries].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
  res.json(sortedInquiries);
});

app.patch('/api/inquiries/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const db = readDb();
  const inquiryIndex = db.inquiries.findIndex(inq => inq.id === id);

  if (inquiryIndex === -1) {
    return res.status(404).json({ error: 'Inquiry not found' });
  }

  db.inquiries[inquiryIndex].status = status;

  if (writeDb(db)) {
    res.json({ success: true, inquiry: db.inquiries[inquiryIndex] });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

app.delete('/api/inquiries/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const filteredInquiries = db.inquiries.filter(inq => inq.id !== id);

  if (db.inquiries.length === filteredInquiries.length) {
    return res.status(404).json({ error: 'Inquiry not found' });
  }

  db.inquiries = filteredInquiries;

  if (writeDb(db)) {
    res.json({ success: true, message: 'Inquiry deleted successfully' });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

// 5. Dealers endpoints (Public)
app.get('/api/dealers', (req, res) => {
  const db = readDb();
  res.json(db.dealers || []);
});

// 6. Dealers endpoints (Protected)
app.post('/api/dealers', requireAuth, (req, res) => {
  const { name, address, lat, lng, phone } = req.body;

  if (!name || !address || !lat || !lng) {
    return res.status(400).json({ error: 'Name, address, latitude, and longitude are required' });
  }

  const db = readDb();
  if (!db.dealers) db.dealers = [];

  const newDealer = {
    id: 'dealer-' + Date.now(),
    name,
    address,
    lat: lat.toString(),
    lng: lng.toString(),
    phone: phone || ''
  };

  db.dealers.push(newDealer);

  if (writeDb(db)) {
    res.status(201).json({ success: true, dealer: newDealer });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

app.delete('/api/dealers/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  
  if (!db.dealers) db.dealers = [];
  const filteredDealers = db.dealers.filter(d => d.id !== id);

  if (db.dealers.length === filteredDealers.length) {
    return res.status(404).json({ error: 'Dealer not found' });
  }

  db.dealers = filteredDealers;

  if (writeDb(db)) {
    res.json({ success: true, message: 'Dealer deleted successfully' });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

// 7. Products endpoint (Public)
app.get('/api/products', (req, res) => {
  const db = readDb();
  res.json(db.products || []);
});

// 7a. Products endpoints (Protected CRUD)
app.post('/api/products', requireAuth, (req, res) => {
  const { name, category, image, badge, spec, info, features, usage, pdf } = req.body;

  if (!name || !category || !image || !badge || !spec) {
    return res.status(400).json({ error: 'Name, category, image, badge, and spec are required' });
  }

  const db = readDb();
  if (!db.products) db.products = [];

  // Generate ID based on name slug
  const baseId = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  let id = baseId;
  let suffix = 1;
  while (db.products.some(p => p.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix++;
  }

  const newProduct = {
    id,
    name,
    category,
    image,
    badge,
    spec,
    tag: name,
    color: category.includes('Construction') ? 'bronze' : (category.includes('Metal') ? 'gold' : 'green'),
    info: info || '',
    features: Array.isArray(features) ? features : (features ? features.split(',').map(f => f.trim()) : []),
    usage: usage || '',
    pdf: pdf || ''
  };

  db.products.push(newProduct);

  if (writeDb(db)) {
    res.status(201).json({ success: true, product: newProduct });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

app.put('/api/products/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { name, category, image, badge, spec, info, features, usage, pdf } = req.body;

  const db = readDb();
  if (!db.products) db.products = [];

  const productIndex = db.products.findIndex(p => p.id === id);
  if (productIndex === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const updatedProduct = {
    ...db.products[productIndex],
    name: name || db.products[productIndex].name,
    category: category || db.products[productIndex].category,
    image: image || db.products[productIndex].image,
    badge: badge || db.products[productIndex].badge,
    spec: spec || db.products[productIndex].spec,
    info: info !== undefined ? info : db.products[productIndex].info,
    features: features !== undefined ? (Array.isArray(features) ? features : features.split(',').map(f => f.trim())) : db.products[productIndex].features,
    usage: usage !== undefined ? usage : db.products[productIndex].usage,
    pdf: pdf !== undefined ? pdf : db.products[productIndex].pdf
  };

  db.products[productIndex] = updatedProduct;

  if (writeDb(db)) {
    res.json({ success: true, product: updatedProduct });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

app.delete('/api/products/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  if (!db.products) db.products = [];

  const filteredProducts = db.products.filter(p => p.id !== id);
  if (db.products.length === filteredProducts.length) {
    return res.status(404).json({ error: 'Product not found' });
  }

  db.products = filteredProducts;

  if (writeDb(db)) {
    res.json({ success: true, message: 'Product deleted successfully' });
  } else {
    res.status(500).json({ error: 'Failed to write to database' });
  }
});

// 8. Statistics endpoint (Protected)
app.get('/api/stats', requireAuth, (req, res) => {
  const db = readDb();
  const inquiries = db.inquiries;
  const dealers = db.dealers || [];

  // Calculate status counts
  const pending = inquiries.filter(i => i.status === 'pending').length;
  const contacted = inquiries.filter(i => i.status === 'contacted').length;
  const resolved = inquiries.filter(i => i.status === 'resolved').length;

  // Calculate project types
  const residential = inquiries.filter(i => i.projectType === 'residential').length;
  const commercial = inquiries.filter(i => i.projectType === 'commercial').length;
  const heritage = inquiries.filter(i => i.projectType === 'heritage').length;

  // Calculate color interest
  const colorInterest = {};
  inquiries.forEach(i => {
    if (i.preferredColor && i.preferredColor !== 'None selected') {
      colorInterest[i.preferredColor] = (colorInterest[i.preferredColor] || 0) + 1;
    }
  });

  // Get recent activity log (last 5 inquiries)
  const recentActivity = [...inquiries]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5)
    .map(i => ({
      id: i.id,
      description: `Inquiry submitted by ${i.name} for ${i.preferredColor}`,
      time: i.timestamp
    }));

  res.json({
    totalInquiries: inquiries.length,
    totalDealers: dealers.length,
    statusCounts: { pending, contacted, resolved },
    projectTypes: { residential, commercial, heritage },
    colorInterest,
    recentActivity
  });
});

// Fallback to serve index.html for undefined routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`==================================================`);
    console.log(`Aurelia Paints server running on http://localhost:${PORT}`);
    console.log(`==================================================`);
  });
}

module.exports = app;
