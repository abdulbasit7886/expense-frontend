import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

const ExpenseReports = () => {
  const [summaryData, setSummaryData] = useState({
    day: null,
    week: null,
    month: null
  });
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [customSummary, setCustomSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllSummaries();
  }, []);

  const fetchAllSummaries = async () => {
    try {
      const [dayResponse, weekResponse, monthResponse] = await Promise.all([
        axios.get('/api/expenses/summary/totals?period=day'),
        axios.get('/api/expenses/summary/totals?period=week'),
        axios.get('/api/expenses/summary/totals?period=month')
      ]);

      setSummaryData({
        day: dayResponse.data,
        week: weekResponse.data,
        month: monthResponse.data
      });

      setCategoryBreakdown(monthResponse.data.categoryBreakdown || []);
    } catch (error) {
      console.error('Error fetching summaries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeSubmit = async (e) => {
    e.preventDefault();
    if (!dateRange.startDate || !dateRange.endDate) {
      alert('Please select both start and end dates');
      return;
    }

    try {
      const response = await axios.get('/api/expenses', {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          limit: 1000
        }
      });

      const expenses = response.data.expenses;
      const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});

      const categoryBreakdown = Object.entries(categoryTotals).map(([category, total]) => ({
        _id: category,
        total,
        count: expenses.filter(exp => exp.category === category).length
      })).sort((a, b) => b.total - a.total);

      setCustomSummary({
        totalAmount: total,
        categoryBreakdown,
        expenseCount: expenses.length,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      });
    } catch (error) {
      console.error('Error fetching custom range data:', error);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Loading reports...
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Expense Reports</h2>
        <p>Comprehensive spending reports with different time periods and custom date ranges.</p>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Today</h3>
          <p className="amount">${summaryData.day?.totalAmount?.toFixed(2) || '0.00'}</p>
          <p style={{ fontSize: '14px', opacity: 0.8 }}>
            {summaryData.day?.categoryBreakdown?.length || 0} categories
          </p>
        </div>
        <div className="summary-card">
          <h3>This Week</h3>
          <p className="amount">${summaryData.week?.totalAmount?.toFixed(2) || '0.00'}</p>
          <p style={{ fontSize: '14px', opacity: 0.8 }}>
            {summaryData.week?.categoryBreakdown?.length || 0} categories
          </p>
        </div>
        <div className="summary-card">
          <h3>This Month</h3>
          <p className="amount">${summaryData.month?.totalAmount?.toFixed(2) || '0.00'}</p>
          <p style={{ fontSize: '14px', opacity: 0.8 }}>
            {summaryData.month?.categoryBreakdown?.length || 0} categories
          </p>
        </div>
      </div>

      <div className="card">
        <h3>Custom Date Range Report</h3>
        <form onSubmit={handleDateRangeSubmit} style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'end', flexWrap: 'wrap' }}>
            <div className="form-group">
              <label htmlFor="start-date">Start Date</label>
              <input
                type="date"
                id="start-date"
                className="form-control"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="end-date">End Date</label>
              <input
                type="date"
                id="end-date"
                className="form-control"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Generate Report
            </button>
          </div>
        </form>

        {customSummary && (
          <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
            <h4>Report Results</h4>
            <p><strong>Period:</strong> {format(new Date(customSummary.startDate), 'MMM dd, yyyy')} - {format(new Date(customSummary.endDate), 'MMM dd, yyyy')}</p>
            <p><strong>Total Spent:</strong> <span style={{ color: '#dc3545', fontWeight: 'bold' }}>${customSummary.totalAmount.toFixed(2)}</span></p>
            <p><strong>Number of Expenses:</strong> {customSummary.expenseCount}</p>
            
            {customSummary.categoryBreakdown.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <h5>Category Breakdown:</h5>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                  {customSummary.categoryBreakdown.map(category => (
                    <div key={category._id} style={{ 
                      padding: '10px', 
                      background: 'white', 
                      borderRadius: '4px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontWeight: 'bold' }}>{category._id}</div>
                      <div style={{ color: '#dc3545', fontWeight: 'bold' }}>${category.total.toFixed(2)}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{category.count} expenses</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {categoryBreakdown.length > 0 && (
        <div className="card">
          <h3>Monthly Category Breakdown</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            {categoryBreakdown.map((category, index) => (
              <div key={category._id} style={{ 
                padding: '20px', 
                background: '#f8f9fa', 
                borderRadius: '8px',
                border: '1px solid #dee2e6',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                  {category._id}
                </div>
                <div style={{ fontSize: '24px', color: '#dc3545', fontWeight: 'bold', marginBottom: '5px' }}>
                  ${category.total.toFixed(2)}
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>
                  {category.count} expense{category.count !== 1 ? 's' : ''}
                </div>
                <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                  {((category.total / summaryData.month.totalAmount) * 100).toFixed(1)}% of total
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};


export default ExpenseReports;
