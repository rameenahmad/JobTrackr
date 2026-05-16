const express = require('express');
const supabase = require('../lib/supabase');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All application routes require a valid JWT
router.use(authMiddleware);

const VALID_STATUSES = ['wishlist', 'applied', 'phone_screen', 'interview', 'offer', 'rejected'];

// GET /api/applications
// Returns all applications for the logged-in user, ordered by status and position
router.get('/', async (req, res) => {
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('user_id', user_id)
    .order('status', { ascending: true })
    .order('position', { ascending: true });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

// POST /api/applications
// Creates a new application for the logged-in user
router.post('/', async (req, res) => {
  const user_id = req.user.id;
  const {
    company_name,
    job_title,
    job_url,
    status,
    salary_min,
    salary_max,
    location,
    notes,
    date_applied,
    interview_date,
    position,
  } = req.body;

  // Validate required fields
  if (!company_name || !job_title || !status) {
    return res.status(400).json({ error: 'company_name, job_title, and status are required.' });
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  const { data, error } = await supabase
    .from('applications')
    .insert([
      {
        user_id,
        company_name,
        job_title,
        job_url: job_url || null,
        status,
        salary_min: salary_min || null,
        salary_max: salary_max || null,
        location: location || null,
        notes: notes || null,
        date_applied: date_applied || null,
        interview_date: interview_date || null,
        position: position ?? 0,
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json(data);
});

// PATCH /api/applications/:id
// Updates any field of an application (including status)
router.patch('/:id', async (req, res) => {
  const user_id = req.user.id;
  const { id } = req.params;
  const updates = req.body;

  // Prevent overriding user_id
  delete updates.user_id;
  delete updates.id;

  if (updates.status && !VALID_STATUSES.includes(updates.status)) {
    return res.status(400).json({
      error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  // Ensure the application belongs to the logged-in user
  const { data: existing, error: fetchError } = await supabase
    .from('applications')
    .select('id')
    .eq('id', id)
    .eq('user_id', user_id)
    .single();

  if (fetchError || !existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const { data, error } = await supabase
    .from('applications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user_id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

// DELETE /api/applications/:id
// Deletes an application owned by the logged-in user
router.delete('/:id', async (req, res) => {
  const user_id = req.user.id;
  const { id } = req.params;

  // Ensure the application belongs to the logged-in user
  const { data: existing, error: fetchError } = await supabase
    .from('applications')
    .select('id')
    .eq('id', id)
    .eq('user_id', user_id)
    .single();

  if (fetchError || !existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('id', id)
    .eq('user_id', user_id);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ message: 'Application deleted successfully.' });
});

// PATCH /api/applications/:id/reorder
// Updates the position field after drag-and-drop within a column
router.patch('/:id/reorder', async (req, res) => {
  const user_id = req.user.id;
  const { id } = req.params;
  const { position } = req.body;

  if (position === undefined || position === null) {
    return res.status(400).json({ error: 'position is required.' });
  }

  if (typeof position !== 'number' || !Number.isInteger(position) || position < 0) {
    return res.status(400).json({ error: 'position must be a non-negative integer.' });
  }

  // Ensure the application belongs to the logged-in user
  const { data: existing, error: fetchError } = await supabase
    .from('applications')
    .select('id')
    .eq('id', id)
    .eq('user_id', user_id)
    .single();

  if (fetchError || !existing) {
    return res.status(404).json({ error: 'Application not found.' });
  }

  const { data, error } = await supabase
    .from('applications')
    .update({ position, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user_id)
    .select()
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json(data);
});

module.exports = router;
