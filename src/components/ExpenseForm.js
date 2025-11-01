import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

const CATEGORIES = [
  'Food', 'Transportation', 'Entertainment', 'Shopping', 
  'Bills', 'Healthcare', 'Education', 'Travel', 'Other'
];

const ExpenseForm = ({ onExpenseAdded, onExpenseUpdated, editingExpense, onCancelEdit }) => {
  const [formData, setFormData] = useState({
    amount: '',
    category: 'Food',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setFormData({
        amount: editingExpense.amount.toString(),
        category: editingExpense.category,
        description: editingExpense.description,
        date: format(new Date(editingExpense.date), 'yyyy-MM-dd')
      });
    } else {
      setFormData({
        amount: '',
        category: 'Food',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd')
      });
    }
  }, [editingExpense]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const expenseData = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      if (editingExpense) {
        const response = await axios.put(`/api/expenses/${editingExpense._id}`, expenseData);
        onExpenseUpdated(response.data);
      } else {
        const response = await axios.post('/api/expenses', expenseData);
        onExpenseAdded(response.data);
        setFormData({
          amount: '',
          category: 'Food',
          description: '',
          date: format(new Date(), 'yyyy-MM-dd')
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      
      <div className="form-group">
        <label htmlFor="amount">Amount ($)</label>
        <input
          type="number"
          id="amount"
          name="amount"
          className="form-control"
          value={formData.amount}
          onChange={handleChange}
          step="0.01"
          min="0"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          className="form-control"
          value={formData.category}
          onChange={handleChange}
          required
        >
          {CATEGORIES.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="description">Description</label>
        <input
          type="text"
          id="description"
          name="description"
          className="form-control"
          value={formData.description}
          onChange={handleChange}
          maxLength="200"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="date">Date</label>
        <input
          type="date"
          id="date"
          name="date"
          className="form-control"
          value={formData.date}
          onChange={handleChange}
          required
        />
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : (editingExpense ? 'Update Expense' : 'Add Expense')}
        </button>
        
        {editingExpense && (
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ExpenseForm;
