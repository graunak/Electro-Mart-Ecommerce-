import React, { useState, useEffect } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import './AdminDashboard.css';
import './AdminProducts.css';

const API_URL = 'http://localhost:3000/api';

interface OrderItem {
  productId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface ShippingAddress {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

interface Order {
  _id: string;
  orderNumber?: string;
  userId: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
}

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'cancelled'>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/orders`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b';
      case 'confirmed': return '#3b82f6';
      case 'shipped': return '#8b5cf6';
      case 'delivered': return '#10b981';
      case 'cancelled': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'failed': return '#ef4444';
      case 'refunded': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  // Filter orders based on selected filter
  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'active') return order.status !== 'cancelled';
    if (filter === 'cancelled') return order.status === 'cancelled';
    return true;
  });

  // Calculate statistics
  const calculateRevenue = () => {
    return orders
      .filter(order => order.paymentStatus === 'paid' && order.status !== 'cancelled')
      .reduce((total, order) => total + order.total, 0);
  };

  const getActiveOrdersCount = () => {
    return orders.filter(order => order.status !== 'cancelled').length;
  };

  const getCancelledOrdersCount = () => {
    return orders.filter(order => order.status === 'cancelled').length;
  };

  // Get next status options
  const getNextStatus = (currentStatus: string): string | null => {
    switch (currentStatus) {
      case 'pending': return 'confirmed';
      case 'confirmed': return 'shipped';
      case 'shipped': return 'delivered';
      default: return null;
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingStatus(true);
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updatedOrder = await response.json();
        setOrders(prev => prev.map(order => 
          order._id === orderId ? updatedOrder : order
        ));
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(updatedOrder);
        }
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    
    setUpdatingStatus(true);
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'cancelled' }),
      });

      if (response.ok) {
        const updatedOrder = await response.json();
        setOrders(prev => prev.map(order => 
          order._id === orderId ? updatedOrder : order
        ));
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder(updatedOrder);
        }
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <div className="admin-header">
            <h1>Orders</h1>
          </div>
          <div className="admin-body">
            {/* Revenue Stats */}
            <div className="dashboard-stats">
              <div className="stat-card">
                <h3>Total Revenue</h3>
                <p>Rs. {calculateRevenue().toLocaleString()}</p>
              </div>
              <div className="stat-card">
                <h3>Total Orders</h3>
                <p>{orders.length}</p>
              </div>
              <div className="stat-card">
                <h3>Active Orders</h3>
                <p>{getActiveOrdersCount()}</p>
              </div>
              <div className="stat-card">
                <h3>Cancelled Orders</h3>
                <p style={{ color: '#ef4444' }}>{getCancelledOrdersCount()}</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="filter-tabs" style={{ marginBottom: '20px' }}>
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                onClick={() => setFilter('all')}
                style={{ marginRight: '10px' }}
              >
                All Orders ({orders.length})
              </Button>
              <Button
                variant={filter === 'active' ? 'default' : 'outline'}
                onClick={() => setFilter('active')}
                style={{ marginRight: '10px' }}
              >
                Active ({getActiveOrdersCount()})
              </Button>
              <Button
                variant={filter === 'cancelled' ? 'default' : 'outline'}
                onClick={() => setFilter('cancelled')}
                style={{ backgroundColor: filter === 'cancelled' ? '#ef4444' : undefined, color: filter === 'cancelled' ? 'white' : '#ef4444' }}
              >
                Cancelled ({getCancelledOrdersCount()})
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-content">
        <div className="admin-header">
          <h1>Orders</h1>
        </div>
        <div className="admin-body">
          {/* Revenue Stats */}
          <div className="admin-stats-grid" style={{ marginBottom: 24 }}>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: '#10b981' }}>💰</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">₹{calculateRevenue().toLocaleString()}</div>
                <div className="admin-stat-label">Total Revenue</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: '#3b82f6' }}>📦</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{orders.length}</div>
                <div className="admin-stat-label">Total Orders</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: '#f59e0b' }}>⏳</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{orders.filter(o => o.status === 'pending').length}</div>
                <div className="admin-stat-label">Pending</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-icon" style={{ background: '#10b981' }}>✓</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{orders.filter(o => o.status === 'delivered').length}</div>
                <div className="admin-stat-label">Delivered</div>
              </div>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="admin-empty-state">
              <div className="admin-empty-icon">📋</div>
              <h2>No Orders Yet</h2>
              <p>Orders will appear here when customers make purchases.</p>
            </div>
          ) : (
            <>
              <div className="admin-products-header">
                <h2>{filteredOrders.length} Orders</h2>
              </div>
              <div className="admin-orders-table">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order._id}>
                        <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                          {order.orderNumber || order._id.slice(-8)}
                        </td>
                        <td style={{ fontSize: '13px' }}>
                          {order.shippingAddress?.name || 'Guest'}
                          {order.shippingAddress?.phone && (
                            <div style={{ color: '#666', fontSize: '11px' }}>
                              {order.shippingAddress.phone}
                            </div>
                          )}
                        </td>
                        <td>
                          {order.items.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '13px' }}>
                              {item.quantity}x {item.name}
                            </div>
                          ))}
                        </td>
                        <td style={{ fontWeight: 600 }}>₹{order.total.toLocaleString()}</td>
                        <td>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: getStatusColor(order.status) + '20',
                            color: getStatusColor(order.status),
                            fontSize: '12px',
                            fontWeight: 500
                          }}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: getPaymentStatusColor(order.paymentStatus) + '20',
                            color: getPaymentStatusColor(order.paymentStatus),
                            fontSize: '12px',
                            fontWeight: 500
                          }}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px', color: '#666' }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button 
                            className="admin-view-btn"
                            onClick={() => setSelectedOrder(order)}
                            style={{
                              padding: '6px 12px',
                              background: '#f0f0f0',
                              border: '1px solid #ddd',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <h2>Order Details</h2>
            
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#666' }}>Order ID:</span>
                <span style={{ fontFamily: 'monospace' }}>{selectedOrder._id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#666' }}>Date:</span>
                <span>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ color: '#666' }}>Payment Method:</span>
                <span style={{ textTransform: 'uppercase' }}>{selectedOrder.paymentMethod}</span>
              </div>
            </div>

            <h3 style={{ fontSize: '16px', marginBottom: 10 }}>Customer Details</h3>
            <div style={{ background: '#f9f9f9', padding: 15, borderRadius: 8, marginBottom: 20 }}>
              <p style={{ margin: '4px 0' }}><strong>Name:</strong> {selectedOrder.shippingAddress?.name || 'N/A'}</p>
              <p style={{ margin: '4px 0' }}><strong>Phone:</strong> {selectedOrder.shippingAddress?.phone || 'N/A'}</p>
              <p style={{ margin: '4px 0' }}><strong>Address:</strong> {selectedOrder.shippingAddress?.address || 'N/A'}</p>
              <p style={{ margin: '4px 0' }}><strong>City:</strong> {selectedOrder.shippingAddress?.city || 'N/A'}</p>
              <p style={{ margin: '4px 0' }}><strong>Pincode:</strong> {selectedOrder.shippingAddress?.pincode || 'N/A'}</p>
            </div>

            <h3 style={{ fontSize: '16px', marginBottom: 10 }}>Order Items</h3>
            <div style={{ marginBottom: 20 }}>
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  padding: '10px 0',
                  borderBottom: '1px solid #eee'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {item.image && (
                      <img src={item.image} alt={item.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                    )}
                    <div>
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>Qty: {item.quantity} × ₹{item.price}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>₹{(item.price * item.quantity).toLocaleString()}</div>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', fontSize: '18px', fontWeight: 700 }}>
                <span>Total</span>
                <span>₹{selectedOrder.total.toLocaleString()}</span>
              </div>
            </div>

            <h3 style={{ fontSize: '16px', marginBottom: 10 }}>Order Status</h3>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
              {['pending', 'confirmed', 'shipped', 'delivered'].map((status) => (
                <span 
                  key={status}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 20,
                    backgroundColor: selectedOrder.status === status ? getStatusColor(status) : '#eee',
                    color: selectedOrder.status === status ? '#fff' : '#666',
                    fontSize: '12px',
                    fontWeight: 500,
                    textTransform: 'capitalize'
                  }}
                >
                  {status}
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {getNextStatus(selectedOrder.status) && (
                <button
                  className="admin-modal-save"
                  onClick={() => handleUpdateStatus(selectedOrder._id, getNextStatus(selectedOrder.status)!)}
                  disabled={updatingStatus}
                  style={{ padding: '10px 20px' }}
                >
                  {updatingStatus ? 'Updating...' : `Mark as ${getNextStatus(selectedOrder.status)}`}
                </button>
              )}
              {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
                <button
                  onClick={() => handleCancelOrder(selectedOrder._id)}
                  disabled={updatingStatus}
                  style={{
                    padding: '10px 20px',
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: updatingStatus ? 'not-allowed' : 'pointer',
                    opacity: updatingStatus ? 0.7 : 1
                  }}
                >
                  Cancel Order
                </button>
              )}
            </div>

            <div className="admin-modal-actions" style={{ marginTop: 20 }}>
              <button className="admin-modal-cancel" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;

