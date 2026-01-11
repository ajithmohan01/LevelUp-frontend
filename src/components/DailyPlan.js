import React, { useState, useEffect } from 'react';
import { dailyPlansAPI, goalsAPI, tasksAPI } from '../api';
import { format, startOfDay, addDays, subDays } from 'date-fns';

function DailyPlan({ userId }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dailyPlan, setDailyPlan] = useState(null);
  const [goals, setGoals] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDailyPlan();
  }, [userId, selectedDate]);

  const loadDailyPlan = async () => {
    try {
      setLoading(true);
      const dateStr = format(startOfDay(selectedDate), 'yyyy-MM-dd');
      
      const [planRes, goalsRes, tasksRes] = await Promise.all([
        dailyPlansAPI.get(userId, dateStr),
        goalsAPI.getAll(userId),
        tasksAPI.getAll(userId, dateStr, dateStr),
      ]);

      setDailyPlan(planRes.data);
      setGoals(goalsRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Error loading daily plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoalProgressUpdate = async (goalId, newValue) => {
    if (!dailyPlan) return;
    
    try {
      const res = await dailyPlansAPI.updateGoalProgress(dailyPlan._id, goalId, newValue);
      setDailyPlan(res.data);
    } catch (error) {
      console.error('Error updating goal progress:', error);
    }
  };

  const handleTaskToggle = async (taskId, isCompleted) => {
    if (!dailyPlan) return;
    
    try {
      const res = await dailyPlansAPI.toggleTask(dailyPlan._id, taskId, isCompleted);
      setDailyPlan(res.data);
      await loadDailyPlan();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  const changeDate = (direction) => {
    setSelectedDate(prev => direction === 'next' ? addDays(prev, 1) : subDays(prev, 1));
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  if (loading) {
    return <div className="card"><p>Loading...</p></div>;
  }

  const getGoalProgress = (goalId) => {
    if (!dailyPlan) return 0;
    const progress = dailyPlan.goalsProgress.find(gp => 
      gp.goalId && gp.goalId._id === goalId
    );
    return progress ? progress.current : 0;
  };

  const isTaskCompleted = (taskId) => {
    if (!dailyPlan) return false;
    const task = dailyPlan.tasks.find(t => t.taskId && t.taskId._id === taskId);
    return task ? task.isCompleted : false;
  };

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2>Daily Plan</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button className="btn btn-secondary btn-small" onClick={() => changeDate('prev')}>
              ← Previous
            </button>
            <div style={{ 
              padding: '0.5rem 1rem', 
              background: '#14b8a6', 
              color: 'white', 
              borderRadius: '8px',
              fontWeight: '500',
              minWidth: '200px',
              textAlign: 'center'
            }}>
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </div>
            <button className="btn btn-secondary btn-small" onClick={() => changeDate('next')}>
              Next →
            </button>
            {!isToday && (
              <button className="btn btn-primary btn-small" onClick={goToToday}>
                Today
              </button>
            )}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem', color: '#14b8a6' }}>Daily Goals Progress</h3>
          {goals.length === 0 ? (
            <p style={{ color: '#666', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
              No active goals. <a href="/goals" style={{ color: '#14b8a6' }}>Create goals</a> to track your progress.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {goals.map(goal => {
                const current = getGoalProgress(goal._id);
                const percentage = goal.target > 0 ? (current / goal.target) * 100 : 0;
                return (
                  <div key={goal._id} style={{ 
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
                          {goal.name}
                        </div>
                        <div style={{ color: '#666', fontSize: '0.9rem' }}>
                          Target: {goal.target} {goal.unit}
                        </div>
                      </div>
                      <span style={{ 
                        color: percentage >= 100 ? '#28a745' : '#14b8a6', 
                        fontWeight: 'bold',
                        fontSize: '1.2rem'
                      }}>
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                    <div style={{ 
                      width: '100%', 
                      height: '12px', 
                      background: '#e0e0e0', 
                      borderRadius: '6px',
                      overflow: 'hidden',
                      marginBottom: '1rem'
                    }}>
                      <div style={{
                        width: `${Math.min(percentage, 100)}%`,
                        height: '100%',
                        background: percentage >= 100 ? '#28a745' : '#14b8a6',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <label style={{ fontSize: '0.9rem', color: '#666' }}>Current:</label>
                      <input
                        type="number"
                        value={current}
                        onChange={(e) => handleGoalProgressUpdate(goal._id, parseInt(e.target.value) || 0)}
                        min="0"
                        max={goal.target * 2}
                        style={{ 
                          width: '100px', 
                          padding: '0.5rem', 
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontSize: '1rem'
                        }}
                      />
                      <span style={{ fontSize: '0.9rem', color: '#666' }}>
                        / {goal.target} {goal.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ color: '#14b8a6' }}>Tasks for This Day</h3>
            <a href="/tasks" className="btn btn-primary btn-small">Manage Tasks</a>
          </div>
          {tasks.length === 0 ? (
            <p style={{ color: '#666', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
              No tasks scheduled for this day. <a href="/tasks" style={{ color: '#14b8a6' }}>Create tasks</a> to plan your day.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {tasks.map(task => {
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
                        color: completed ? '#666' : '#333',
                        marginBottom: task.description ? '0.25rem' : '0'
                      }}>
                        {task.title}
                      </div>
                      {task.description && (
                        <div style={{ fontSize: '0.875rem', color: '#666' }}>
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

        {dailyPlan && dailyPlan.notes !== undefined && (
          <div style={{ marginTop: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', color: '#14b8a6' }}>Notes</h3>
            <textarea
              value={dailyPlan.notes || ''}
              onChange={async (e) => {
                try {
                  const res = await dailyPlansAPI.update(dailyPlan._id, { ...dailyPlan, notes: e.target.value });
                  setDailyPlan(res.data);
                } catch (error) {
                  console.error('Error updating notes:', error);
                }
              }}
              placeholder="Add notes for this day..."
              style={{
                width: '100%',
                padding: '1rem',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                minHeight: '100px',
                fontFamily: 'inherit',
                fontSize: '1rem'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default DailyPlan;
