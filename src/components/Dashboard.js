import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ExpenseSummary from './ExpenseSummary';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
    fetchRecentExpenses();
  }, []);

  const fetchSummary = async () => {
    try {
      const response = await axios.get('/api/expenses/summary/totals?period=month');
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const fetchRecentExpenses = async () => {
    try {
      const response = await axios.get('/api/expenses?limit=5');
      setRecentExpenses(response.data.expenses);
    } catch (error) {
      console.error('Error fetching recent expenses:', error);
    } finally {
      setLoading(false);
    }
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
        <h2>Dashboard Overview</h2>
        <p>Welcome to your expense tracker! Here's a quick overview of your financial activity.</p>
      </div>

      <ExpenseSummary summary={summary} />
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="card">
          <h3>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/expenses" className="btn btn-primary" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Manage Expenses
            </Link>
            <Link to="/reports" className="btn btn-secondary" style={{ textDecoration: 'none', textAlign: 'center' }}>
              View Reports
            </Link>
            <Link to="/analytics" className="btn btn-secondary" style={{ textDecoration: 'none', textAlign: 'center' }}>
              Analytics & Charts
            </Link>
          </div>
        </div>

        <div className="card">
          <h3>Recent Expenses</h3>
          {recentExpenses.length === 0 ? (
            <p>No expenses yet. <Link to="/expenses">Add your first expense!</Link></p>
          ) : (
            <div>
              {recentExpenses.map(expense => (
                <div key={expense._id} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  padding: '8px 0', 
                  borderBottom: '1px solid #eee' 
                }}>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{expense.description}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{expense.category}</div>
                  </div>
                  <div style={{ fontWeight: 'bold', color: '#dc3545' }}>
                    ${expense.amount.toFixed(2)}
                  </div>
                </div>
              ))}
              <Link to="/expenses" style={{ fontSize: '14px' }}>View all expenses →</Link>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
