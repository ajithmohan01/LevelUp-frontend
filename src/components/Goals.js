import React, { useState, useEffect } from 'react';
import { goalsAPI } from '../api';

function Goals({ userId }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formData, setFormData] = useState({
    type: 'water',
    name: '',
    target: '',
    unit: '',
  });

  useEffect(() => {
    loadGoals();
  }, [userId]);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const res = await goalsAPI.getAll(userId);
      setGoals(res.data);
    } catch (error) {
      console.error('Error loading goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        await goalsAPI.update(editingGoal._id, { ...formData, userId, target: parseInt(formData.target) });
      } else {
        await goalsAPI.create({ ...formData, userId, target: parseInt(formData.target) });
      }
      setShowForm(false);
      setEditingGoal(null);
      setFormData({ type: 'water', name: '', target: '', unit: '' });
      await loadGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
      alert('Error saving goal. Please try again.');
    }
  };

  const handleEdit = (goal) => {
    setEditingGoal(goal);
    setFormData({
      type: goal.type,
      name: goal.name,
      target: goal.target.toString(),
      unit: goal.unit || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      try {
        await goalsAPI.delete(id);
        await loadGoals();
      } catch (error) {
        console.error('Error deleting goal:', error);
        alert('Error deleting goal. Please try again.');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingGoal(null);
    setFormData({ type: 'water', name: '', target: '', unit: '' });
  };

  if (loading) {
    return <div className="card"><p>Loading...</p></div>;
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2>Daily Goals</h2>
          {!showForm && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              + Add Goal
            </button>
          )}
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '1rem' }}>{editingGoal ? 'Edit Goal' : 'New Goal'}</h3>
            <div className="form-group">
              <label>Goal Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                required
              >
                <option value="water">Water Intake</option>
                <option value="gym">Gym Activity</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Goal Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Drink Water, Gym Session"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Target Value</label>
                <input
                  type="number"
                  value={formData.target}
                  onChange={(e) => setFormData({ ...formData, target: e.target.value })}
                  placeholder="e.g., 8"
                  required
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Unit</label>
                <input
                  type="text"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="e.g., glasses, hours, km"
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                {editingGoal ? 'Update' : 'Create'} Goal
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {goals.length === 0 ? (
          <p style={{ color: '#666', textAlign: 'center', padding: '2rem' }}>
            No goals yet. Create your first goal to start tracking!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {goals.map(goal => (
              <div
                key={goal._id}
                style={{
                  padding: '1.5rem',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: '500', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                    {goal.name}
                  </div>
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>
                    Type: <span style={{ textTransform: 'capitalize' }}>{goal.type}</span> | 
                    Target: {goal.target} {goal.unit}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="btn btn-secondary btn-small"
                    onClick={() => handleEdit(goal)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => handleDelete(goal._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Goals;
