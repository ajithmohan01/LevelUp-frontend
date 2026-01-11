import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../api';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function Reports({ userId }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    loadReport();
  }, [userId, dateRange]);

  const loadReport = async () => {
    try {
      setLoading(true);
      const res = await reportsAPI.get(userId, dateRange.startDate, dateRange.endDate);
      setReport(res.data);
    } catch (error) {
      console.error('Error loading report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const setPresetRange = (days) => {
    const end = new Date();
    const start = subDays(end, days);
    setDateRange({
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(end, 'yyyy-MM-dd'),
    });
  };

  if (loading) {
    return <div className="card"><p>Loading...</p></div>;
  }

  if (!report) {
    return <div className="card"><p>No report data available.</p></div>;
  }

  const chartData = report.dailyStats.map(stat => ({
    date: format(new Date(stat.date), 'MMM d'),
    completionRate: parseFloat(stat.completionRate),
    tasksCompleted: stat.tasksCompleted,
    tasksTotal: stat.tasksTotal,
  }));

  return (
    <div>
      <div className="card">
        <h2>Progress Reports</h2>
        
        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem', color: '#14b8a6' }}>Date Range</h3>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="form-group" style={{ margin: 0, flex: 1, minWidth: '200px' }}>
              <label>Start Date</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ margin: 0, flex: 1, minWidth: '200px' }}>
              <label>End Date</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-small" onClick={() => setPresetRange(7)}>
              Last 7 Days
            </button>
            <button className="btn btn-secondary btn-small" onClick={() => setPresetRange(30)}>
              Last 30 Days
            </button>
            <button className="btn btn-secondary btn-small" onClick={() => setPresetRange(90)}>
              Last 90 Days
            </button>
            <button className="btn btn-secondary btn-small" onClick={() => {
              setDateRange({
                startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
                endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
              });
            }}>
              This Month
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#667eea' }}>Task Statistics</h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            <div style={{ padding: '1.5rem', background: '#14b8a6', color: 'white', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {report.taskStats.total}
              </div>
              <div>Total Tasks</div>
            </div>
            <div style={{ padding: '1.5rem', background: '#28a745', color: 'white', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {report.taskStats.completed}
              </div>
              <div>Completed Tasks</div>
            </div>
            <div style={{ padding: '1.5rem', background: '#ffc107', color: 'white', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {report.taskStats.completionRate}%
              </div>
              <div>Completion Rate</div>
            </div>
          </div>

          {chartData.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>Daily Task Completion Rate</h4>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="completionRate" stroke="#14b8a6" strokeWidth={2} name="Completion %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {chartData.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <h4 style={{ marginBottom: '1rem', color: '#333' }}>Daily Tasks Completed</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="tasksCompleted" fill="#28a745" name="Completed" />
                  <Bar dataKey="tasksTotal" fill="#6c757d" name="Total" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {report.goalProgress && report.goalProgress.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', color: '#14b8a6' }}>Goal Progress Summary</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {report.goalProgress.map((goal, index) => (
                <div key={index} style={{ 
                  padding: '1.5rem', 
                  background: '#f8f9fa', 
                  borderRadius: '8px' 
                }}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '1rem'
                  }}>
                    <div>
                      <div style={{ fontWeight: '500', fontSize: '1.1rem', marginBottom: '0.25rem' }}>
                        {goal.goalName}
                      </div>
                      <div style={{ color: '#666', fontSize: '0.9rem' }}>
                        Type: <span style={{ textTransform: 'capitalize' }}>{goal.goalType}</span> | 
                        Target: {goal.target} {goal.unit} | 
                        Average: {goal.averageProgress.toFixed(1)} {goal.unit}
                      </div>
                    </div>
                    <span style={{ 
                      color: goal.completionRate >= 100 ? '#28a745' : '#14b8a6', 
                      fontWeight: 'bold',
                      fontSize: '1.2rem'
                    }}>
                      {goal.completionRate.toFixed(1)}%
                    </span>
                  </div>
                  <div style={{ 
                    width: '100%', 
                    height: '12px', 
                    background: '#e0e0e0', 
                    borderRadius: '6px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${Math.min(goal.completionRate, 100)}%`,
                      height: '100%',
                      background: goal.completionRate >= 100 ? '#28a745' : '#14b8a6',
                      transition: 'width 0.3s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
