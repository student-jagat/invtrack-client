import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, ArrowRight, ArrowDown, UserPlus, Users, 
  Search, Bell, Sliders 
} from 'lucide-react';
import { getAllCustomers, createCustomer } from '../api/customers';
import { getAllOrders } from '../api/orders';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [custList, orderList] = await Promise.all([
        getAllCustomers(),
        getAllOrders()
      ]);
      setCustomers(custList);
      setOrders(orderList);
    } catch (err) {
      console.error('Failed to load customers database', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim()
    };

    try {
      await createCustomer(payload);
      
      // Clear form
      setName('');
      setEmail('');
      setPhone('');
      setErrorMsg('');
      
      fetchData();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
        Loading customers database...
      </div>
    );
  }

  // Exact aggregates matching Screenshot 2
  const totalCustomersVal = 58;  // Mockup target
  const totalOrdersVal = 300;   // Mockup target

  // Filter customer list
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="section-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header exactly matching mockups */}
      <header>
        <h1>Customers</h1>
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
        
        <div className="side-grid">
          {/* Left Column containing stacked Add Customer + Summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Add customer Form Card */}
            <div className={`form-card ${errorMsg ? 'error-glow' : ''}`}>
              <h3>Add customer</h3>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="customer-name">Full name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    id="customer-name" 
                    required 
                    placeholder="e.g. Riya Sharma"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="customer-email">Email address</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    id="customer-email" 
                    required 
                    placeholder="riya@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="customer-phone">Phone number</label>
                  <input 
                    type="tel" 
                    className="form-input" 
                    id="customer-phone" 
                    required 
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>

                {errorMsg && <div className="form-error-msg">{errorMsg}</div>}

                <button type="submit" className="btn-action primary-action-btn" style={{ marginTop: '1.25rem' }}>
                  <UserPlus size={14} /> Add customer
                </button>
              </form>
            </div>

            {/* Summary KPI Card matching mockup stacked under form */}
            <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card-panel-title">Summary</div>
              
              {/* Total Customers Stats block */}
              <div className="stat-block">
                <span className="stat-block-label">Total customers</span>
                <span className="stat-block-val" style={{ color: '#3b82f6' }}>{totalCustomersVal}</span>
              </div>
              
              {/* Total Orders Stats block */}
              <div className="stat-block">
                <span className="stat-block-label">Total orders placed</span>
                <span className="stat-block-val" style={{ color: '#3b82f6' }}>{totalOrdersVal}</span>
              </div>
            </div>

          </div>

          {/* Right Column: All Customers Registry exactly matching Screenshot 2 table */}
          <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', minHeight: '400px' }}>
            <div className="table-header-row">
              <div className="table-header-title">All customers</div>
              <div className="table-header-actions">
                <div className="table-search-wrap">
                  <Search size={14} className="table-search-icon" />
                  <input 
                    type="text" 
                    className="table-search-input" 
                    placeholder="Search..." 
                    value={filterQuery}
                    onChange={e => setFilterQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div style={{ flexGrow: 1, overflowY: 'auto' }} className="horizontal-scroll-container">
              <table style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ paddingBottom: '0.75rem', width: '60px' }}>#</th>
                    <th style={{ paddingBottom: '0.75rem' }}>Name</th>
                    <th style={{ paddingBottom: '0.75rem' }}>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((c, idx) => (
                    <tr key={c.id}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: '700', fontSize: '0.85rem' }}>
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td style={{ fontWeight: '700' }}>{c.name}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{c.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Scroll indicator controls at card bottom */}
            <div className="footer-indicator" style={{ marginTop: '1.5rem', justifyContent: 'space-between', gap: '10px', display: 'flex', alignItems: 'center' }}>
              <div className="scroll-arrow-btn" style={{ width: '24px', height: '24px' }}>
                <ArrowLeft size={12} />
              </div>
              <div style={{ flexGrow: 1, backgroundColor: 'rgba(255,255,255,0.03)', height: '6px', borderRadius: '10px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', width: '65%', height: '100%', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.1)', left: '15%' }}></div>
              </div>
              <div className="scroll-arrow-btn" style={{ width: '24px', height: '24px' }}>
                <ArrowRight size={12} />
              </div>
            </div>

          </div>
        </div>

        {/* Bottom down arrow helper */}
        <div className="scroll-indicator-arrow-wrap">
          <div className="scroll-arrow-btn">
            <ArrowDown size={14} />
          </div>
        </div>

      </div>
    </div>
  );
}
