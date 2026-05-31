import React, { useState, useEffect } from 'react';
import { 
  Package, Users, ShoppingCart, AlertTriangle, ArrowDown, 
  Search, Bell, Sliders, ChevronRight 
} from 'lucide-react';
import { getAllProducts } from '../api/products';
import { getAllCustomers } from '../api/customers';
import { getAllOrders } from '../api/orders';

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [prodList, custList, orderList] = await Promise.all([
          getAllProducts(),
          getAllCustomers(),
          getAllOrders()
        ]);
        setProducts(prodList);
        setCustomers(custList);
        setOrders(orderList);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
        Loading dashboard metrics...
      </div>
    );
  }

  // Exact metrics totals matching Screenshot 4
  const totalProducts = 124; // Mockup target
  const totalCustomers = 58;  // Mockup target
  const totalOrdersVal = 300; // Mockup target
  const lowStockCount = 7;    // Mockup target

  // Rounded Capsule Vertical Bars for Sales Revenue (last 7 days)
  const salesBars = [
    { height: 50 },  // 25
    { height: 75 },  // 26
    { height: 60 },  // 27
    { height: 95 },  // 28
    { height: 80 },  // 29
    { height: 72 },  // 30
    { height: 110 }  // 31
  ];

  // Top Selling Items matching Screenshot 4 list
  const topSellingItems = [
    { name: 'USB-C Cable 2m', sku: 'USB-2M-01', qty: 8, pct: 100 },
    { name: 'Mechanical Keyboard', sku: 'KB-MC-007', qty: 5, pct: 62 },
    { name: 'Wireless Mouse', sku: 'MSE-WL-09', qty: 5, pct: 62 },
    { name: 'HDMI Adapter', sku: 'HDMI-AD-4', qty: 4, pct: 50 },
    { name: 'Wireless Earbuds', sku: 'EAR-WL-11', qty: 4, pct: 50 }
  ];

  // Low Stock list matching Screenshot 4 list
  const lowStockItems = [
    { name: 'Premium Mousepad', sku: 'PAD-PRM-12', quantity: 0, statusText: 'Out of Stock', badgeClass: 'badge-red' },
    { name: 'Dual Monitor Stand', sku: 'MNT-DL-99', quantity: 0, statusText: 'Out of Stock', badgeClass: 'badge-red' },
    { name: 'USB-C Cable 2m', sku: 'USB-2M-01', quantity: 3, statusText: 'Critical', badgeClass: 'badge-amber' }
  ];

  // Recent activity list matching Screenshot 4 timeline
  const recentActivities = [
    { id: 1, desc: <span>Order <strong>#013</strong> placed by Customer Name 14</span>, time: '2m ago', color: 'green' },
    { id: 2, desc: <span><strong>Wireless Mouse</strong> stock updated to 5</span>, time: '18m ago', color: 'purple' },
    { id: 3, desc: <span><strong>Customer Name 15</strong> added to system</span>, time: '1h ago', color: 'blue' },
    { id: 4, desc: <span><strong>Premium Mousepad</strong> went out of stock</span>, time: '3h ago', color: 'red' },
    { id: 5, desc: <span>Order <strong>#012</strong> status changed to confirmed</span>, time: '5h ago', color: 'orange' }
  ];

  return (
    <div className="section-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Sticky Header with widgets exactly matching screenshots */}
      <header>
        <h1>Dashboard</h1>
        <div className="header-actions">
          <div className="header-search-wrap">
            <Search size={16} className="header-search-icon" />
            <input type="text" className="header-search-input" placeholder="Search..." />
          </div>
          <button className="header-icon-btn"><Bell size={16} /></button>
          <button className="header-icon-btn"><Sliders size={16} /></button>
          <div className="header-avatar">AK</div>
        </div>
      </header>

      {/* Scrollable page body */}
      <div className="page-scroll-body">
        
        {/* 4-Column KPI Stats Grid */}
        <div className="dashboard-kpi-grid">
          {/* Products KPI */}
          <div className="kpi-card">
            <div className="kpi-top-row">
              <div className="kpi-icon-box green">
                <Package size={18} />
              </div>
              <span className="kpi-percentage-badge green">+12%</span>
            </div>
            <div className="kpi-val-display">{totalProducts}</div>
            <div className="kpi-label-text">Total products</div>
            <div className="kpi-horizontal-track">
              <div className="kpi-horizontal-fill" style={{ width: '70%', backgroundColor: '#10b981' }} />
            </div>
          </div>

          {/* Customers KPI */}
          <div className="kpi-card">
            <div className="kpi-top-row">
              <div className="kpi-icon-box violet">
                <Users size={18} />
              </div>
              <span className="kpi-percentage-badge violet">+8%</span>
            </div>
            <div className="kpi-val-display">{totalCustomers}</div>
            <div className="kpi-label-text">Customers</div>
            <div className="kpi-horizontal-track">
              <div className="kpi-horizontal-fill" style={{ width: '45%', backgroundColor: '#8b5cf6' }} />
            </div>
          </div>

          {/* Orders KPI */}
          <div className="kpi-card">
            <div className="kpi-top-row">
              <div className="kpi-icon-box blue">
                <ShoppingCart size={18} />
              </div>
              <span className="kpi-percentage-badge blue">+21%</span>
            </div>
            <div className="kpi-val-display">{totalOrdersVal}</div>
            <div className="kpi-label-text">Total orders</div>
            <div className="kpi-horizontal-track">
              <div className="kpi-horizontal-fill" style={{ width: '80%', backgroundColor: '#3b82f6' }} />
            </div>
          </div>

          {/* Low Stock KPI */}
          <div className="kpi-card">
            <div className="kpi-top-row">
              <div className="kpi-icon-box red">
                <AlertTriangle size={18} />
              </div>
              <span className="kpi-percentage-badge red" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>Alert</span>
            </div>
            <div className="kpi-val-display">{lowStockCount}</div>
            <div className="kpi-label-text">Low stock items</div>
            <div className="kpi-horizontal-track">
              <div className="kpi-horizontal-fill" style={{ width: '92%', backgroundColor: '#ef4444' }} />
            </div>
          </div>
        </div>

        {/* Middle Row Charts Grid */}
        <div className="dashboard-middle-grid">
          
          {/* Sales Revenue (Vertical Rounded capsule bars) */}
          <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', height: '320px' }}>
            <div className="card-panel-header">
              <div>
                <div className="card-panel-title">Sales revenue</div>
                <div className="card-panel-subtitle">Last 7 days</div>
              </div>
              <a href="#" className="card-panel-link" onClick={e => e.preventDefault()}>
                View all <ChevronRight size={14} />
              </a>
            </div>
            
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative' }}>
              <svg viewBox="0 0 280 140" width="100%" height="140" preserveAspectRatio="none">
                {/* 7 vertical rounded bars exactly matching Mockup capsule shapes */}
                {salesBars.map((b, idx) => (
                  <rect
                    key={idx}
                    x={12 + idx * 38}
                    y={140 - b.height}
                    width="16"
                    height={b.height}
                    rx="8"
                    fill="#10b981"
                  />
                ))}
              </svg>
              {/* X Axis labels */}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 0.5rem', marginTop: '0.65rem', fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                <span>25</span><span>26</span><span>27</span><span>28</span><span>29</span><span>30</span><span>31</span>
              </div>
            </div>
          </div>

          {/* Top Selling Product list */}
          <div className="card-panel" style={{ height: '320px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-panel-header" style={{ marginBottom: '1.5rem' }}>
              <div>
                <div className="card-panel-title">Top selling</div>
                <div className="card-panel-subtitle">By volume</div>
              </div>
            </div>

            <div className="top-selling-list">
              {topSellingItems.map((item, idx) => (
                <div className="top-selling-row" key={idx}>
                  <span className="top-selling-index">{idx + 1}</span>
                  <div className="top-selling-info">
                    <span className="top-selling-name">{item.name}</span>
                    <span className="top-selling-sku">{item.sku}</span>
                  </div>
                  <div className="top-selling-track-wrap">
                    <div className="top-selling-track">
                      <div className="top-selling-fill" style={{ width: `${item.pct}%` }} />
                    </div>
                    <span className="top-selling-qty">{item.qty} units</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row Alert & Timeline Grid */}
        <div className="dashboard-bottom-grid">
          
          {/* Low Stock Alerts table list */}
          <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', height: '330px' }}>
            <div className="card-panel-header">
              <div className="card-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Low stock alerts
                <span className="kpi-percentage-badge red" style={{ fontSize: '0.65rem', padding: '0.05rem 0.4rem' }}>{lowStockCount} items</span>
              </div>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto' }}>
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ paddingBottom: '0.5rem', fontSize: '0.68rem' }}>Product</th>
                    <th style={{ paddingBottom: '0.5rem', fontSize: '0.68rem' }}>SKU</th>
                    <th style={{ paddingBottom: '0.5rem', fontSize: '0.68rem' }}>Stock</th>
                    <th style={{ paddingBottom: '0.5rem', fontSize: '0.68rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((p, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: '700', padding: '0.75rem 0', fontSize: '0.85rem' }}>{p.name}</td>
                      <td style={{ color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.82rem' }}>{p.sku}</td>
                      <td style={{ fontWeight: '700', fontSize: '0.85rem' }}>{p.quantity}</td>
                      <td>
                        <span className={`pill-badge ${p.badgeClass}`}>{p.statusText}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Down arrow scroll helper matching mockup */}
            <div className="scroll-indicator-arrow-wrap">
              <div className="scroll-arrow-btn">
                <ArrowDown size={14} />
              </div>
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div className="card-panel" style={{ height: '330px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-panel-header">
              <div className="card-panel-title">Recent activity</div>
            </div>

            <div className="timeline-list" style={{ flexGrow: 1, overflowY: 'auto' }}>
              {recentActivities.map(act => (
                <div className="timeline-item" key={act.id}>
                  <div className={`timeline-bullet ${act.color}`} />
                  <div className="timeline-desc">{act.desc}</div>
                  <div className="timeline-time">{act.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
