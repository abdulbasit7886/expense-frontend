import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ExpenseAnalytics = () => {
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState(null);
  const [chartPeriod, setChartPeriod] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, [chartPeriod]);

  const fetchAnalyticsData = async () => {
    try {
      const [dailyResponse, monthlyResponse] = await Promise.all([
        axios.get(`/api/expenses/summary/daily?days=${chartPeriod}`),
        axios.get('/api/expenses/summary/totals?period=month')
      ]);

      setDailyData(dailyResponse.data);
      setMonthlyData(monthlyResponse.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          Loading analytics...
        </div>
      </div>
    );
  }

  // Prepare line chart data
  const lineChartData = {
    labels: dailyData.map(item => {
      const date = new Date(item._id.year, item._id.month - 1, item._id.day);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }),
    datasets: [
      {
        label: 'Daily Spending',
        data: dailyData.map(item => item.total),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
        fill: true,
      },
    ],
  };

  // Prepare bar chart data
  const barChartData = {
    labels: dailyData.slice(-7).map(item => {
      const date = new Date(item._id.year, item._id.month - 1, item._id.day);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }),
    datasets: [
      {
        label: 'Last 7 Days Spending',
        data: dailyData.slice(-7).map(item => item.total),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)',
          'rgba(199, 199, 199, 0.8)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
          'rgba(199, 199, 199, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Prepare doughnut chart data
  const doughnutData = {
    labels: monthlyData?.categoryBreakdown?.map(cat => cat._id) || [],
    datasets: [
      {
        label: 'Spending by Category',
        data: monthlyData?.categoryBreakdown?.map(cat => cat.total) || [],
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF',
          '#4BC0C0',
        ],
        hoverBackgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
          '#FF6384',
          '#C9CBCF',
          '#4BC0C0',
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value.toFixed(2);
          }
        }
      }
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${context.label}: $${context.parsed.toFixed(2)} (${percentage}%)`;
          }
        }
      }
    },
  };

  // Calculate statistics
  const totalSpent = dailyData.reduce((sum, item) => sum + item.total, 0);
  const avgDaily = dailyData.length > 0 ? totalSpent / dailyData.length : 0;
  const maxDay = dailyData.reduce((max, item) => item.total > max.total ? item : max, { total: 0 });
  const spendingDays = dailyData.filter(item => item.total > 0).length;

  return (
    <div className="container">
      <div className="card">
        <h2>Expense Analytics</h2>
        <p>Visual analysis of your spending patterns with interactive charts and insights.</p>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total Spent ({chartPeriod} days)</h3>
          <p className="amount">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Daily Average</h3>
          <p className="amount">${avgDaily.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Highest Day</h3>
          <p className="amount">${maxDay.total.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Active Days</h3>
          <p className="amount">{spendingDays}</p>
          <p style={{ fontSize: '14px', opacity: 0.8 }}>
            out of {chartPeriod} days
          </p>
        </div>
      </div>

      <div className="card">
        <h3>Chart Period</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          {[7, 14, 30, 60, 90].map(days => (
            <button
              key={days}
              className={`btn ${chartPeriod === days ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setChartPeriod(days)}
            >
              {days} Days
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
        
        <div className="card">
          <h3>Spending Trend</h3>
          {dailyData.length > 0 ? (
            <Line data={lineChartData} options={chartOptions} />
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
              No data available for the selected period
            </div>
          )}
        </div>

        <div className="card">
          <h3>Last 7 Days</h3>
          {dailyData.length > 0 ? (
            <Bar data={barChartData} options={chartOptions} />
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
              No data available
            </div>
          )}
        </div>

        <div className="card">
          <h3>Category Distribution</h3>
          {monthlyData?.categoryBreakdown?.length > 0 ? (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          ) : (
            <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
              No category data available
            </div>
          )}
        </div>

        <div className="card">
          <h3>Spending Patterns</h3>
          <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <strong>Spending Frequency:</strong>
              <div style={{ marginTop: '5px' }}>
                You spent money on {spendingDays} out of {chartPeriod} days 
                ({((spendingDays / chartPeriod) * 100).toFixed(1)}% of days)
              </div>
            </div>
            
            <div style={{ marginBottom: '15px' }}>
              <strong>Consistency Score:</strong>
              <div style={{ marginTop: '5px' }}>
                {avgDaily > 0 ? (
                  <span style={{ 
                    color: spendingDays / chartPeriod > 0.5 ? '#dc3545' : '#28a745' 
                  }}>
                    {spendingDays / chartPeriod > 0.7 ? 'High' : 
                     spendingDays / chartPeriod > 0.4 ? 'Medium' : 'Low'} spending frequency
                  </span>
                ) : (
                  'No spending data'
                )}
              </div>
            </div>

            {monthlyData?.categoryBreakdown?.length > 0 && (
              <div>
                <strong>Top Category:</strong>
                <div style={{ marginTop: '5px' }}>
                  {monthlyData.categoryBreakdown[0]._id} - $
                  {monthlyData.categoryBreakdown[0].total.toFixed(2)} 
                  ({((monthlyData.categoryBreakdown[0].total / monthlyData.totalAmount) * 100).toFixed(1)}% of total)
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default ExpenseAnalytics;
