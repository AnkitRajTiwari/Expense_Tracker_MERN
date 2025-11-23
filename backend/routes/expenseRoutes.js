const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, async (req, res) => {
  const { amount, category, date, description } = req.body;
  if (!amount || !category || !date) {
    console.error('Error: All fields (amount, category, date) are required.');
    return res.status(400).json({ message: 'All fields (amount, category, date) are required.' });
  }
  const newExpense = { amount: parseFloat(amount), category, date, description };
  req.user.expenses.push(newExpense);
  await req.user.save();
  console.log('Expense added successfully:', req.user.expenses[req.user.expenses.length - 1]);
  res.status(201).json(req.user.expenses[req.user.expenses.length - 1]);
});

router.get('/', protect, async (req, res) => {
  const { category, startDate, endDate } = req.query;
  let filteredExpenses = req.user.expenses;

  if (category) {
    filteredExpenses = filteredExpenses.filter(expense => expense.category.toLowerCase() === category.toLowerCase());
  }

  if (startDate) {
    filteredExpenses = filteredExpenses.filter(expense => new Date(expense.date) >= new Date(startDate));
  }
  if (endDate) {
    filteredExpenses = filteredExpenses.filter(expense => new Date(expense.date) <= new Date(endDate));
  }

  res.status(200).json(filteredExpenses);
});

router.get('/summary', protect, async (req, res) => {
  const summary = req.user.expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});
  res.status(200).json(summary);
});

router.put('/:id', protect, async (req, res) => {
  const { id } = req.params;
  const { amount, category, date, description } = req.body;

  if (!amount || !category || !date) {
    return res.status(400).json({ message: 'All fields (amount, category, date) are required.' });
  }

  const expenseIndex = req.user.expenses.findIndex(expense => expense._id.toString() === id);

  if (expenseIndex > -1) {
    req.user.expenses[expenseIndex] = { ...req.user.expenses[expenseIndex], amount: parseFloat(amount), category, date, description };
    await req.user.save();
    res.status(200).json(req.user.expenses[expenseIndex]);
  } else {
    res.status(404).json({ message: 'Expense not found.' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  const { id } = req.params;
  console.log(`Attempting to delete expense with ID: ${id}`);
  console.log('Current expenses before delete:', req.user.expenses.map(e => e._id));
  const initialLength = req.user.expenses.length;
  req.user.expenses = req.user.expenses.filter(expense => expense._id.toString() !== id);
  await req.user.save();
  if (req.user.expenses.length < initialLength) {
    console.log(`Successfully deleted expense with ID: ${id}`);
    res.status(200).json({ message: 'Expense deleted successfully.' });
  } else {
    console.log(`Expense with ID ${id} not found.`);
    res.status(404).json({ message: 'Expense not found.' });
  }
});

router.delete('/', protect, async (req, res) => {
  req.user.expenses = [];
  await req.user.save();
  res.status(200).json({ message: 'All expenses cleared successfully.' });
});

module.exports = router;
