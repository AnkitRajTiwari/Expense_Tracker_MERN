const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    res.status(200).json(req.user.categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, async (req, res) => {
  const { category } = req.body;

  if (!category) {
    console.error('Error: Category name is required.');
    return res.status(400).json({ message: 'Category name is required.' });
  }

  if (req.user.categories.includes(category)) {
    console.error(`Error: Category '${category}' already exists.`);
    return res.status(400).json({ message: 'Category already exists.' });
  }

  try {
    req.user.categories.push(category);
    await req.user.save();
    console.log(`Category '${category}' added successfully!`);
    res.status(201).json(req.user.categories);
  } catch (error) {
    console.error('Error adding category:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
