import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Users, ShoppingCart, Settings, ChevronRight } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside>
      {/* Brand Icon & Name */}
      <div className="brand">
        <div className="brand-icon">
          <svg viewBox="0 0 24 24" style={{ width: '18px', height: '18px', fill: 'none', stroke: 'currentColor', strokeWidth: '2.5' }}>
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
            <line x1="12" y1="22.08" x2="12" y2="12"/>
          </svg>
        </div>
        <h2>InvTrack</h2>
      </div>

      {/* Categories */}
      <div className="sidebar-category-header">Main</div>
      <ul className="nav-links">
        <li className="nav-item">
          <NavLink to="/" className={({ isActive }) => "nav-btn" + (isActive ? " active" : "")} end>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/products" className={({ isActive }) => "nav-btn" + (isActive ? " active" : "")}>
            <Package size={18} />
            Products
          </NavLink>
        </li>
      </ul>

      <div className="sidebar-category-header">Management</div>
      <ul className="nav-links">
        <li className="nav-item">
          <NavLink to="/customers" className={({ isActive }) => "nav-btn" + (isActive ? " active" : "")}>
            <Users size={18} />
            Customers
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/orders" className={({ isActive }) => "nav-btn" + (isActive ? " active" : "")}>
            <ShoppingCart size={18} />
            Orders
            <span className="sidebar-badge">3</span>
          </NavLink>
        </li>
      </ul>

      {/* Footer */}
      <div className="sidebar-footer">
        <NavLink to="#" className="nav-btn">
          <Settings size={18} />
          Settings
        </NavLink>
        
        <div className="admin-profile">
          <div className="admin-avatar">AK</div>
          <span className="admin-name">Admin</span>
          <ChevronRight size={14} className="admin-chevron" />
        </div>
      </div>
    </aside>
  );
}
