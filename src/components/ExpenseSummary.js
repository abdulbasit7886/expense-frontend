import React from 'react';

const ExpenseSummary = ({ summary }) => {
  if (!summary) {
    return (
      <div className="summary-cards">
        <div className="summary-card">
          <h3>This Month</h3>
          <p className="amount">$0.00</p>
        </div>
      </div>
    );
  }

  const topCategories = summary.categoryBreakdown.slice(0, 3);

  return (
    <>
      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total This Month</h3>
          <p className="amount">${summary.totalAmount.toFixed(2)}</p>
        </div>
        
        {topCategories.map((category, index) => (
          <div key={category._id} className="summary-card">
            <h3>{category._id}</h3>
            <p className="amount">${category.total.toFixed(2)}</p>
            <p style={{ fontSize: '14px', opacity: 0.8 }}>
              {category.count} expense{category.count !== 1 ? 's' : ''}
            </p>
          </div>
        ))}
      </div>

      {summary.categoryBreakdown.length > 0 && (
        <div className="card">
          <h3>Category Breakdown</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
            {summary.categoryBreakdown.map(category => (
              <div key={category._id} style={{ 
                padding: '15px', 
                background: '#f8f9fa', 
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                  {category._id}
                </div>
                <div style={{ fontSize: '18px', color: '#dc3545', fontWeight: 'bold' }}>
                  ${category.total.toFixed(2)}
                </div>
                <div style={{ fontSize: '12px', color: '#666' }}>
                  {category.count} expense{category.count !== 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default ExpenseSummary;
