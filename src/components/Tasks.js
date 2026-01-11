import React, { useState, useEffect } from 'react';
import { tasksAPI } from '../api';
import { format, startOfMonth, endOfMonth } from 'date-fns';

function Tasks({ userId }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewMode, setViewMode] = useState('month'); // 'month' or 'all'
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    priority: 'medium',
  });

  useEffect(() => {
    loadTasks();
  }, [userId, viewMode]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      let res;
      if (viewMode === 'month') {
        const start = format(startOfMonth(new Date()), 'yyyy-MM-dd');
        const end = format(endOfMonth(new Date()), 'yyyy-MM-dd');
        res = await tasksAPI.getAll(userId, start, end);
      } else {
        res = await tasksAPI.getAll(userId);
      }
      setTasks(res.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await tasksAPI.update(editingTask._id, { ...formData, userId });
      } else {
        await tasksAPI.create({ ...formData, userId });
      }
      setShowForm(false);
      setEditingTask(null);
      setFormData({
        title: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        priority: 'medium',
      });
      await loadTasks();
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Error saving task. Please try again.');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      date: format(new Date(task.date), 'yyyy-MM-dd'),
      priority: task.priority,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await tasksAPI.delete(id);
        await loadTasks();
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Error deleting task. Please try again.');
      }
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await tasksAPI.update(task._id, {
        ...task,
        isCompleted: !task.isCompleted,
      });
      await loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
    setFormData({
      title: '',
      description: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      priority: 'medium',
    });
  };

  if (loading) {
    return <div className="card"><p>Loading...</p></div>;
  }

  const groupedTasks = tasks.reduce((acc, task) => {
    const dateKey = format(new Date(task.date), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(task);
    return acc;
  }, {});

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h2>Tasks</h2>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div>
              <button
                className={`btn btn-small ${viewMode === 'month' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('month')}
              >
                This Month
              </button>
              <button
                className={`btn btn-small ${viewMode === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setViewMode('all')}
                style={{ marginLeft: '0.5rem' }}
              >
                All Tasks
              </button>
            </div>
            {!showForm && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                + Add Task
              </button>
            )}
          </div>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '1rem' }}>{editingTask ? 'Edit Task' : 'New Task'}</h3>
            <div className="form-group">
              <label>Task Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter task description (optional)"
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                {editingTask ? 'Update' : 'Create'} Task
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {tasks.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
            No tasks yet. Create your first task to start planning!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '2rem' }}>
            {Object.keys(groupedTasks).sort().reverse().map(dateKey => (
              <div key={dateKey}>
                <h3 style={{ 
                  marginBottom: '1rem', 
                  color: '#14b8a6',
                  borderBottom: '2px solid #14b8a6',
                  paddingBottom: '0.5rem'
                }}>
                  {format(new Date(dateKey), 'EEEE, MMMM d, yyyy')}
                </h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {groupedTasks[dateKey].map(task => (
                    <div
                      key={task._id}
                      style={{
                        padding: '1rem',
                        background: task.isCompleted ? '#d4edda' : '#f8f9fa',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={task.isCompleted}
                        onChange={() => handleToggleComplete(task)}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{
                          textDecoration: task.isCompleted ? 'line-through' : 'none',
                          fontWeight: '500',
                          color: task.isCompleted ? '#666' : '#333',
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
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => handleEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => handleDelete(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Tasks;
