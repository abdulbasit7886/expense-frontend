import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ExpenseForm from './ExpenseForm';
import ExpenseList from './ExpenseList';

const ExpenseManager = () => {
  const [expenses, setExpenses] = useState([]);
  const [filters, setFilters] = useState({
    category: '',
    startDate: '',
    endDate: ''
  });
  const [loading, setLoading] = useState(true);
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    fetchExpenses();
  }, [filters]);

  const fetchExpenses = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/expenses?${params}`);
      setExpenses(response.data.expenses);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseAdded = (newExpense) => {
    setExpenses([newExpense, ...expenses]);
  };

  const handleExpenseUpdated = (updatedExpense) => {
    setExpenses(expenses.map(exp => 
      exp._id === updatedExpense._id ? updatedExpense : exp
    ));
    setEditingExpense(null);
  };

  const handleExpenseDeleted = (deletedId) => {
    setExpenses(expenses.filter(exp => exp._id !== deletedId));
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Expense Management</h2>
        <p>Add, edit, and manage all your expenses. Use the form below to add new expenses and the list to manage existing ones.</p>
      </div>

      <div className="card">
        <h3>{editingExpense ? 'Edit Expense' : 'Add New Expense'}</h3>
        <ExpenseForm
          onExpenseAdded={handleExpenseAdded}
          onExpenseUpdated={handleExpenseUpdated}
          editingExpense={editingExpense}
          onCancelEdit={() => setEditingExpense(null)}
        />
      </div>

      <ExpenseList
        expenses={expenses}
        onExpenseDeleted={handleExpenseDeleted}
        onExpenseEdit={setEditingExpense}
        filters={filters}
        onFilterChange={handleFilterChange}
      />

    </div>
  );
};

export default ExpenseManager;
