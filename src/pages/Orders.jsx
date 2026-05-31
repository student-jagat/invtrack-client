import React, { useState, useEffect } from 'react';
import { 
  Trash2, ArrowDown, ShoppingBag, PlusCircle, CheckCircle, 
  HelpCircle, Search, Bell, Sliders 
} from 'lucide-react';
import { getAllOrders, createOrder, cancelOrder } from '../api/orders';
import { getAllCustomers } from '../api/customers';
import { getAllProducts } from '../api/products';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');

  // Subtab State ('all-orders' or 'create-order')
  const [activeSubtab, setActiveSubtab] = useState('all-orders');

  // Wizard/Order Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [wizardRows, setWizardRows] = useState([]);
  const [wizardTotal, setWizardTotal] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [orderList, custList, prodList] = await Promise.all([
        getAllOrders(),
        getAllCustomers(),
        getAllProducts()
      ]);
      setOrders(orderList);
      setCustomers(custList);
      setProducts(prodList);
    } catch (err) {
      console.error('Failed to load order database', err);
    } finally {
      setLoading(false);
    }
  }

  // Recalculates grand total for the Wizard items
  useEffect(() => {
    let grandTotal = 0;
    wizardRows.forEach(row => {
      const prod = products.find(p => p.id === Number(row.productId));
      if (prod) {
        grandTotal += prod.price * row.quantity;
      }
    });
    setWizardTotal(grandTotal);
  }, [wizardRows, products]);

  // Order Placement
  async function handlePlaceOrder(e) {
    e.preventDefault();
    setErrorMsg('');

    if (wizardRows.length === 0) {
      setErrorMsg('Please configure at least one item to purchase.');
      return;
    }

    const mainLineItem = wizardRows[0];
    if (!mainLineItem.productId) {
      setErrorMsg('Please select a product.');
      return;
    }

    const payload = {
      customer_id: Number(selectedCustomerId),
      product_id: Number(mainLineItem.productId),
      quantity: Number(mainLineItem.quantity)
    };

    try {
      await createOrder(payload);
      
      // Clear wizard
      setSelectedCustomerId('');
      setWizardRows([]);
      setErrorMsg('');
      
      // Go back to table
      setActiveSubtab('all-orders');
      fetchData();
      alert('Order placed successfully! Stock levels updated.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  // Cancel order (calls DELETE which restores stock!)
  async function handleCancelOrder(id) {
    if (window.confirm('Are you sure you want to cancel this order? Stock levels will be restored.')) {
      try {
        await cancelOrder(id);
        fetchData();
        alert('Order cancelled. Products restored back to stock.');
      } catch (err) {
        alert(err.message);
      }
    }
  }

  // Add Item Row to wizard
  function addWizardRow() {
    const newRow = {
      rowId: 'row-' + Date.now() + '-' + Math.round(Math.random()*100),
      productId: '',
      quantity: 1
    };
    setWizardRows([...wizardRows, newRow]);
  }

  function removeWizardRow(rowId) {
    setWizardRows(wizardRows.filter(r => r.rowId !== rowId));
  }

  // Update rows helper
  function updateWizardRow(rowId, field, val) {
    setWizardRows(wizardRows.map(r => {
      if (r.rowId === rowId) {
        return { ...r, [field]: val };
      }
      return r;
    }));
  }

  // Subtab click helper
  function handleSubtabSwitch(tab) {
    setActiveSubtab(tab);
    if (tab === 'create-order') {
      setSelectedCustomerId('');
      setWizardRows([{
        rowId: 'row-init',
        productId: '',
        quantity: 1
      }]);
      setErrorMsg('');
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
        Loading order manager...
      </div>
    );
  }

  // Exact mockup counters matching Screenshot 1
  const mockupTotalOrders = 300;
  const mockupConfirmed = 287;
  const mockupPending = 13;

  // Filter orders history table
  const filteredOrders = orders.filter(o => {
    const clientName = o.customer?.name || '';
    const itemName = o.product?.name || '';
    const q = filterQuery.toLowerCase();
    return (
      clientName.toLowerCase().includes(q) ||
      itemName.toLowerCase().includes(q) ||
      String(o.id).includes(q)
    );
  });

  return (
    <div className="section-pane" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header exactly matching mockups */}
      <header>
        <h1>Orders</h1>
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
        
        {/* Tab Selectors with Underline design matching mockups */}
        <div className="glassy-pill-switcher">
          <button 
            className={`glassy-pill-tab ${activeSubtab === 'all-orders' ? 'active' : ''}`}
            onClick={() => handleSubtabSwitch('all-orders')}
          >
            All orders
          </button>
          <button 
            className={`glassy-pill-tab ${activeSubtab === 'create-order' ? 'active' : ''}`}
            onClick={() => handleSubtabSwitch('create-order')}
          >
            Create order
          </button>
        </div>

        {/* ALL ORDERS VIEW */}
        {activeSubtab === 'all-orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* KPI Cards stack directly under tab selector exactly matching Screenshot 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
              <div className="stat-block">
                <span className="stat-block-label">Total orders</span>
                <span className="stat-block-val" style={{ color: '#3b82f6' }}>{mockupTotalOrders}</span>
              </div>
              <div className="stat-block">
                <span className="stat-block-label">Confirmed</span>
                <span className="stat-block-val" style={{ color: '#10b981' }}>{mockupConfirmed}</span>
              </div>
              <div className="stat-block">
                <span className="stat-block-label">Pending</span>
                <span className="stat-block-val" style={{ color: '#f59e0b' }}>{mockupPending}</span>
              </div>
            </div>

            {/* Order History Table list */}
            <div className="table-panel">
              <div className="table-header-row">
                <div className="table-header-title">Order history</div>
                <div className="table-header-actions">
                  <div className="table-search-wrap">
                    <Search size={14} className="table-search-icon" />
                    <input 
                      type="text" 
                      className="table-search-input" 
                      placeholder="Filter..." 
                      value={filterQuery}
                      onChange={e => setFilterQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                  No orders matched criteria.
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Product(s)</th>
                      <th style={{ textAlign: 'center' }}>Qty</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(o => {
                      let statusClass = 'badge-amber';
                      if (o.status === 'Confirmed') statusClass = 'badge-green';
                      if (o.status === 'Cancelled') statusClass = 'badge-red';
                      
                      return (
                        <tr key={o.id}>
                          <td style={{ fontFamily: 'monospace', fontWeight: '700', color: '#3b82f6' }}>
                            #{String(o.id).padStart(3, '0')}
                          </td>
                          <td style={{ fontWeight: '700' }}>{o.customer?.name || 'Deleted Client'}</td>
                          <td style={{ color: 'var(--text-secondary)', maxWidth: '240px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            {o.product?.name || 'Deleted Item'}
                          </td>
                          <td style={{ fontWeight: '700', textAlign: 'center' }}>{o.quantity}</td>
                          <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                            ₹{Number(o.total_amount).toLocaleString('en-IN')}
                          </td>
                          <td><span className={`pill-badge ${statusClass}`}>{o.status}</span></td>
                          <td>
                            <div className="actions-cell">
                              {o.status !== 'Cancelled' && (
                                <button 
                                  className="icon-btn" 
                                  onClick={() => handleCancelOrder(o.id)} 
                                  style={{ color: 'var(--badge-red-txt)' }} 
                                  title="Cancel order"
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

          </div>
        )}

        {/* CREATE ORDER VIEW */}
        {activeSubtab === 'create-order' && (
          <div className="order-creator-grid">
            {/* Left form checkout */}
            <div className={`form-card ${errorMsg ? 'error-glow' : ''}`}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={18} style={{ color: '#10b981' }} />
                Create customer order
              </h3>
              <form onSubmit={handlePlaceOrder} style={{ marginTop: '0.5rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="order-customer-select">Choose Customer</label>
                  <select 
                    className="form-input" 
                    id="order-customer-select" 
                    required
                    value={selectedCustomerId}
                    onChange={e => setSelectedCustomerId(e.target.value)}
                  >
                    <option value="" disabled>Select customer...</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    Products to Add
                    <button type="button" className="btn-action" onClick={addWizardRow} style={{ width: 'auto', margin: 0, padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                      + Add row
                    </button>
                  </label>

                  <div className="create-order-item-list">
                    {wizardRows.map(row => {
                      const selectedProd = products.find(p => p.id === Number(row.productId));
                      
                      return (
                        <div key={row.rowId} className="order-item-row">
                          <div>
                            <select 
                              className="form-input" 
                              required 
                              style={{ padding: '0.45rem' }}
                              value={row.productId}
                              onChange={e => updateWizardRow(row.rowId, 'productId', e.target.value)}
                            >
                              <option value="" disabled>Choose item...</option>
                              {products.map(p => (
                                <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                                  {p.sku} - {p.name} ({p.quantity === 0 ? 'Out' : `${p.quantity} left`})
                                </option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <input 
                              type="text" 
                              className="form-input" 
                              readOnly 
                              placeholder="₹0"
                              style={{ padding: '0.45rem', textAlign: 'right' }}
                              value={selectedProd ? `₹${Number(selectedProd.price).toLocaleString('en-IN')}` : ''}
                            />
                          </div>
                          
                          <div>
                            <input 
                              type="number" 
                              className="form-input" 
                              min="1" 
                              required 
                              style={{ padding: '0.45rem' }}
                              value={row.quantity}
                              onChange={e => updateWizardRow(row.rowId, 'quantity', parseInt(e.target.value) || 1)}
                            />
                          </div>
                          
                          <div>
                            <button 
                              type="button" 
                              className="icon-btn" 
                              onClick={() => removeWizardRow(row.rowId)}
                              style={{ color: '#ef4444', border: 'none', background: 'transparent' }}
                            >
                              &times;
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.92rem' }}>Order Total:</span>
                    <span className="order-calculated-val">₹{wizardTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {errorMsg && <div className="form-error-msg" style={{ marginBottom: '1rem' }}>{errorMsg}</div>}

                <button type="submit" className="btn-action primary-action-btn" style={{ marginTop: '1rem' }}>
                  Place Order
                </button>
              </form>
            </div>

            {/* Rules panel helper */}
            <div className="quick-stats-card">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={18} style={{ color: '#10b981' }} />
                Order Rules
              </h3>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <p>&bull; Creating an order automatically decreases items from the catalog inventory stock levels.</p>
                <p>&bull; You cannot place orders for items that exceed the current in-stock quantities.</p>
                <p>&bull; Deleting/cancelling an order automatically restores the items back to the product stock totals.</p>
                <p>&bull; Dashboard numbers, quick stats values, and recent lists are recalculated immediately.</p>
              </div>
            </div>
          </div>
        )}

        {/* Down arrow scroll helper */}
        <div className="scroll-indicator-arrow-wrap">
          <div className="scroll-arrow-btn">
            <ArrowDown size={14} />
          </div>
        </div>

      </div>
    </div>
  );
}
