const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// In-memory database (replace with real DB later)
const grievances = [];
const users = [];

// ==================== ROUTES ====================

// 1. HEALTH CHECK (Test if server works)
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running! ✅' });
});

// 2. SUBMIT GRIEVANCE (Student)
app.post('/api/grievances', (req, res) => {
  const { title, description, category, priority, location, isAnonymous } = req.body;

  // Validate input
  if (!title || !description || !category) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Create new grievance
  const grievance = {
    id: uuidv4(),
    title,
    description,
    category,
    priority: priority ? priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase() : 'Medium',
    location: location || 'Not specified',
    isAnonymous: isAnonymous || false,
    status: 'Submitted',
    submittedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  grievances.push(grievance);

  res.status(201).json({
    message: 'Grievance submitted successfully!',
    grievance,
  });
});

// 3. GET ALL GRIEVANCES (Admin)
app.get('/api/grievances', (req, res) => {
  res.json({
    total: grievances.length,
    grievances,
  });
});

// 4. GET SINGLE GRIEVANCE (By ID)
app.get('/api/grievances/:id', (req, res) => {
  const grievance = grievances.find(g => g.id === req.params.id);

  if (!grievance) {
    return res.status(404).json({ error: 'Grievance not found' });
  }

  res.json(grievance);
});

// 5. UPDATE STATUS (Admin)
app.put('/api/grievances/:id/status', (req, res) => {
  const { newStatus, remarks } = req.body;

  const grievance = grievances.find(g => g.id === req.params.id);

  if (!grievance) {
    return res.status(404).json({ error: 'Grievance not found' });
  }

  grievance.status = newStatus;
  grievance.remarks = remarks;
  grievance.updatedAt = new Date().toISOString();

  res.json({
    message: 'Status updated',
    grievance,
  });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 API Health Check: http://localhost:${PORT}/api/health`);
});