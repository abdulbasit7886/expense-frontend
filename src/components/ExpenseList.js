import React from 'react';
import axios from 'axios';
import { format } from 'date-fns';

const CATEGORIES = [
  'Food', 'Transportation', 'Entertainment', 'Shopping', 
  'Bills', 'Healthcare', 'Education', 'Travel', 'Other'
];

const ExpenseList = ({ expenses, onExpenseDeleted, onExpenseEdit, filters, onFilterChange }) => {
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await axios.delete(`/api/expenses/${id}`);
        onExpenseDeleted(id);
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Error deleting expense');
      }
    }
  };

  const handleFilterChange = (e) => {
    onFilterChange({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    onFilterChange({
      category: '',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <div className="card">
      <h3>Expense History</h3>
      
      <div className="filters">
        <div className="form-group">
          <label htmlFor="filter-category">Filter by Category</label>
          <select
            id="filter-category"
            name="category"
            className="form-control"
            value={filters.category}
            onChange={handleFilterChange}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-start-date">Start Date</label>
          <input
            type="date"
            id="filter-start-date"
            name="startDate"
            className="form-control"
            value={filters.startDate}
            onChange={handleFilterChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="filter-end-date">End Date</label>
          <input
            type="date"
            id="filter-end-date"
            name="endDate"
            className="form-control"
            value={filters.endDate}
            onChange={handleFilterChange}
          />
        </div>

        <div className="form-group">
          <label>&nbsp;</label>
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="expense-list">
        {expenses.length === 0 ? (
          <p>No expenses found. Add your first expense above!</p>
        ) : (
          expenses.map(expense => (
            <div key={expense._id} className="expense-item">
              <div className="expense-info">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '5px' }}>
                  <span className="expense-category">{expense.category}</span>
                  <span className="expense-amount">${expense.amount.toFixed(2)}</span>
                </div>
                <div style={{ marginBottom: '5px' }}>
                  <strong>{expense.description}</strong>
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>
                  {format(new Date(expense.date), 'MMM dd, yyyy')}
                </div>
              </div>
              <div className="expense-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => onExpenseEdit(expense)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(expense._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExpenseList;
