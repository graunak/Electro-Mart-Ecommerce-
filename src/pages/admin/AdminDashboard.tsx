import React, { useState, useEffect } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import './AdminDashboard.css';

const API_URL = 'http://localhost:3000/api';

interface Order {
  _id: string;
  userId: string;
  items: Array<{
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

const AdminDashboard: React.FC = () => {
  const [productsCount, setProductsCount] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch products
      const productsRes = await fetch(`${API_URL}/products`);
      if (productsRes.ok) {
        const products = await productsRes.json();
        setProductsCount(products.length);
      }

      // Fetch orders
      const ordersRes = await fetch(`${API_URL}/orders`);
      if (ordersRes.ok) {
        const orders: Order[] = await ordersRes.json();
        setOrdersCount(orders.length);
        
        // Calculate revenue from paid orders
        const totalRevenue = orders
          .filter(order => order.paymentStatus === 'paid')
          .reduce((sum, order) => sum + (order.total || 0), 0);
        setRevenue(totalRevenue);
      }

      // Fetch users
      const usersRes = await fetch(`${API_URL}/users`);
      if (usersRes.ok) {
        const users: User[] = await usersRes.json();
        setUsersCount(users.length);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <div className="admin-header">
            <h1>Dashboard</h1>
          </div>
          <div className="admin-body">
            <p>Loading dashboard...</p>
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
          <h1>Dashboard</h1>
        </div>
        <div className="admin-body">
          <div className="admin-stats">
            <div className="admin-stat-card">
              <div className="admin-stat-label">Total Products</div>
              <div className="admin-stat-value">{productsCount}</div>
              <div className="admin-stat-change">Active listings</div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-label">Total Orders</div>
              <div className="admin-stat-value">{ordersCount}</div>
              <div className="admin-stat-change">{ordersCount > 0 ? 'Orders placed' : 'No orders yet'}</div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-label">Total Users</div>
              <div className="admin-stat-value">{usersCount}</div>
              <div className="admin-stat-change">{usersCount > 0 ? 'Registered users' : 'No users yet'}</div>
            </div>
            <div className="admin-stat-card">
              <div className="admin-stat-label">Revenue</div>
              <div className="admin-stat-value">₹{revenue.toLocaleString()}</div>
              <div className="admin-stat-change">{revenue > 0 ? 'From paid orders' : 'No revenue yet'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
