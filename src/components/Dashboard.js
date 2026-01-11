import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { goalsAPI, tasksAPI, dailyPlansAPI } from '../api';
import { format, startOfDay } from 'date-fns';

function Dashboard({ userId }) {
  const [goals, setGoals] = useState([]);
  const [todayTasks, setTodayTasks] = useState([]);
  const [todayPlan, setTodayPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [userId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const today = format(startOfDay(new Date()), 'yyyy-MM-dd');
      
      const [goalsRes, tasksRes, planRes] = await Promise.all([
        goalsAPI.getAll(userId),
        tasksAPI.getAll(userId, today, today),
        dailyPlansAPI.get(userId, today),
      ]);

      setGoals(goalsRes.data);
      setTodayTasks(tasksRes.data);
      setTodayPlan(planRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoalProgressUpdate = async (goalId, newValue) => {
    if (!todayPlan) return;
    
    try {
      const res = await dailyPlansAPI.updateGoalProgress(todayPlan._id, goalId, newValue);
      setTodayPlan(res.data);
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating goal progress:', error);
    }
  };

  const handleTaskToggle = async (taskId, isCompleted) => {
    if (!todayPlan) return;
    
    try {
      const res = await dailyPlansAPI.toggleTask(todayPlan._id, taskId, isCompleted);
      setTodayPlan(res.data);
      await loadDashboardData();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  if (loading) {
    return <div className="card"><p>Loading...</p></div>;
  }

  const getGoalProgress = (goalId) => {
    if (!todayPlan) return 0;
    const progress = todayPlan.goalsProgress.find(gp => 
      gp.goalId && gp.goalId._id === goalId
    );
    return progress ? progress.current : 0;
  };

  const isTaskCompleted = (taskId) => {
    if (!todayPlan) return false;
    const task = todayPlan.tasks.find(t => t.taskId && t.taskId._id === taskId);
    return task ? task.isCompleted : false;
  };

  return (
    <div>
      <div className="card">
        <h2>Today's Overview</h2>
        
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#14b8a6' }}>Daily Goals</h3>
          {goals.length === 0 ? (
            <p style={{ color: '#666' }}>No active goals. <Link to="/goals">Create one</Link></p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {goals.map(goal => {
                const current = getGoalProgress(goal._id);
                const percentage = goal.target > 0 ? (current / goal.target) * 100 : 0;
                return (
                  <div key={goal._id} style={{ 
                    padding: '1rem', 
                    background: '#f8f9fa', 
                    borderRadius: '8px' 
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.5rem'
                    }}>
                      <span style={{ fontWeight: '500' }}>
                        {goal.name} ({current}/{goal.target} {goal.unit})
                      </span>
                      <span style={{ color: '#14b8a6', fontWeight: 'bold' }}>
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                    <div style={{ 
                      width: '100%', 
                      height: '8px', 
                      background: '#e0e0e0', 
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${Math.min(percentage, 100)}%`,
                        height: '100%',
                        background: percentage >= 100 ? '#28a745' : '#14b8a6',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="number"
                        value={current}
                        onChange={(e) => handleGoalProgressUpdate(goal._id, parseInt(e.target.value) || 0)}
                        min="0"
                        max={goal.target * 2}
                        style={{ 
                          width: '80px', 
                          padding: '0.25rem', 
                          border: '1px solid #ddd',
                          borderRadius: '4px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ color: '#14b8a6' }}>Today's Tasks</h3>
            <Link to="/daily-plan" className="btn btn-primary btn-small">View Daily Plan</Link>
          </div>
          {todayTasks.length === 0 ? (
            <p style={{ color: '#666' }}>No tasks for today. <Link to="/tasks">Create one</Link></p>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {todayTasks.map(task => {
                const completed = isTaskCompleted(task._id);
                return (
                  <div 
                    key={task._id} 
                    style={{ 
                      padding: '1rem', 
                      background: completed ? '#d4edda' : '#f8f9fa',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={completed}
                      onChange={(e) => handleTaskToggle(task._id, e.target.checked)}
                      style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        textDecoration: completed ? 'line-through' : 'none',
                        fontWeight: '500',
                        color: completed ? '#666' : '#333'
                      }}>
                        {task.title}
                      </div>
                      {task.description && (
                        <div style={{ fontSize: '0.875rem', color: '#666', marginTop: '0.25rem' }}>
                          {task.description}
                        </div>
                      )}
                    </div>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      background: task.priority === 'high' ? '#dc3545' : 
                                  task.priority === 'medium' ? '#ffc107' : '#6c757d',
                      color: 'white'
                    }}>
                      {task.priority}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <Link to="/goals" className="btn btn-primary" style={{ textAlign: 'center' }}>
            Manage Goals
          </Link>
          <Link to="/tasks" className="btn btn-primary" style={{ textAlign: 'center' }}>
            Manage Tasks
          </Link>
          <Link to="/daily-plan" className="btn btn-primary" style={{ textAlign: 'center' }}>
            Daily Plan
          </Link>
          <Link to="/reports" className="btn btn-primary" style={{ textAlign: 'center' }}>
            View Reports
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
