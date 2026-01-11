import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Goals from './components/Goals';
import Tasks from './components/Tasks';
import DailyPlan from './components/DailyPlan';
import Reports from './components/Reports';
import './App.css';

const USER_ID = 'user1'; // In a real app, this would come from authentication

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-title">🌱 Personal Growth Tracker</h1>
            <div className="nav-links">
              <Link to="/">Dashboard</Link>
              <Link to="/goals">Goals</Link>
              <Link to="/tasks">Tasks</Link>
              <Link to="/daily-plan">Daily Plan</Link>
              <Link to="/reports">Reports</Link>
            </div>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard userId={USER_ID} />} />
            <Route path="/goals" element={<Goals userId={USER_ID} />} />
            <Route path="/tasks" element={<Tasks userId={USER_ID} />} />
            <Route path="/daily-plan" element={<DailyPlan userId={USER_ID} />} />
            <Route path="/reports" element={<Reports userId={USER_ID} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
