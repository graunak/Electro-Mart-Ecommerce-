import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Package, MapPin, CreditCard, LogOut, Edit2, X, RefreshCw } from 'lucide-react';
import OrderReceiptModal from '@/components/OrderReceiptModal';
import './MyAccount.css';

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  totalAmount: number;
  paymentMethod: string;
  shippingAddress: {
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
  };
}

interface Address {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const API_URL = 'http://localhost:3000/api';

const MyAccount: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isAddressFormOpen, setIsAddressFormOpen] = useState(false);
  const [newAddress, setNewAddress] = useState<Address>({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    setProfileName(user.name || '');
    setProfilePhone(user.phone || '');
    setAddresses(user.addresses || []);

    fetchUserProfile();
    fetchOrders();
  }, [user, navigate]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // If no token, show empty state
        setOrders([]);
        setLoading(false);
        return;
      }

      const response = await fetch('http://localhost:3000/api/orders/my-orders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Transform data to match frontend interface
        const transformedOrders = data.map((order: any) => ({
          id: order._id,
          orderNumber: order.orderNumber || `ORD-${order._id.slice(-6)}`,
          date: order.createdAt,
          status: order.status,
          items: order.items.map((item: any) => ({
            id: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image || '/api/placeholder/100/100'
          })),
          totalAmount: order.total,
          paymentMethod: order.paymentMethod,
          shippingAddress: {
            name: order.shippingAddress?.name || user?.name || 'Guest',
            address: order.shippingAddress?.address || '',
            city: order.shippingAddress?.city || '',
            state: order.shippingAddress?.state || '',
            pincode: order.shippingAddress?.pincode || '',
            phone: order.shippingAddress?.phone || ''
          }
        }));
        setOrders(transformedOrders);
      } else {
        console.error('Failed to fetch orders');
        // Show mock data for demo purposes
        setOrders([
          {
            id: 'mock-1',
            orderNumber: 'ORD-2024-001',
            date: new Date().toISOString(),
            status: 'delivered',
            items: [
              {
                id: '1',
                name: 'Wireless Bluetooth Headphones',
                price: 2999,
                quantity: 1,
                image: '/api/placeholder/100/100'
              }
            ],
            totalAmount: 2999,
            paymentMethod: 'UPI',
            shippingAddress: {
              name: user?.name || 'John Doe',
              address: '123 Main Street',
              city: 'Mumbai',
              state: 'Maharashtra',
              pincode: '400001',
              phone: '9876543210'
            }
          },
          {
            id: 'mock-2',
            orderNumber: 'ORD-2024-002',
            date: new Date().toISOString(),
            status: 'pending',
            items: [
              {
                id: '2',
                name: 'Smart Watch Series 5',
                price: 8999,
                quantity: 1,
                image: '/api/placeholder/100/100'
              }
            ],
            totalAmount: 8999,
            paymentMethod: 'Credit Card',
            shippingAddress: {
              name: user?.name || 'Enter Your Name',
              address: 'Enter your address',
              city: 'Enter your city',
              state: 'Enter your state',
              pincode: 'Enter your pincode',
              phone: 'Enter your phone number'
            }
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      // Show mock data on error too
      setOrders([
        {
          id: 'demo-1',
          orderNumber: 'ORD-2024-001',
          date: new Date().toISOString(),
          status: 'delivered',
          items: [
            {
              id: '1',
              name: 'Sample Product',
              price: 999,
              quantity: 2,
              image: '/api/placeholder/100/100'
            }
          ],
          totalAmount: 1998,
          paymentMethod: 'COD',
          shippingAddress: {
            name: user?.name || 'Demo User',
            address: 'Sample Address',
            city: 'Sample City',
            state: 'Sample State',
            pincode: '000000',
            phone: '0000000000'
          }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setProfileName(data.name || '');
        setProfilePhone(data.phone || '');
        setAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
          addresses
        })
      });

      if (response.ok) {
        await refreshUser();
        alert('Profile updated successfully');
        setIsEditingProfile(false);
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Unable to save profile. Please try again later.');
    }
  };

  const handleAddAddress = () => {
    setIsAddressFormOpen(true);
  };

  const handleCancelAddress = () => {
    setIsAddressFormOpen(false);
    setNewAddress({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
  };

  const handleSaveAddress = async () => {
    if (!newAddress.name || !newAddress.phone || !newAddress.address || !newAddress.city || !newAddress.state || !newAddress.pincode) {
      alert('Please fill all address fields');
      return;
    }

    const updatedAddresses = [...addresses, newAddress];

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/users/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          addresses: updatedAddresses
        })
      });

      if (response.ok) {
        setAddresses(updatedAddresses);
        setNewAddress({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
        setIsAddressFormOpen(false);
        await refreshUser();
        alert('Address added successfully');
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to save address');
      }
    } catch (error) {
      console.error('Error saving address:', error);
      alert('Unable to save address. Please try again later.');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingOrderId(orderId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        // Update local state
        setOrders(orders.map(order => 
          order.id === orderId 
            ? { ...order, status: 'cancelled' as const }
            : order
        ));
        alert('Order cancelled successfully');
      } else {
        alert('Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Error cancelling order');
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canCancelOrder = (status: Order['status']) => {
    return status === 'pending' || status === 'confirmed';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsReceiptModalOpen(true);
  };

  const handleCloseReceiptModal = () => {
    setIsReceiptModalOpen(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="my-account-page">
        <Navbar />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading your account...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-account-page">
      <Navbar />
      
      <div className="container mx-auto px-4">
        <div className="my-account-header">
          <h1>My Account</h1>
          <p>Manage your profile and view your orders</p>
        </div>

        <Tabs defaultValue="orders" className="my-account-tabs">
          <TabsList className="my-account-tabs-list grid w-full grid-cols-3 gap-3 p-2">
            <TabsTrigger className="my-account-tab-trigger" value="orders">Orders</TabsTrigger>
            <TabsTrigger className="my-account-tab-trigger" value="profile">Profile</TabsTrigger>
            <TabsTrigger className="my-account-tab-trigger" value="addresses">Addresses</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="my-account-tabs-content space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order History
                  </span>
                  <Button variant="outline" size="sm" onClick={fetchOrders}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="empty-state">
                    <Package className="empty-state-icon" />
                    <h3>No orders found</h3>
                    <p>Start shopping to see your orders here</p>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/products')}
                    >
                      Start Shopping
                    </Button>
                  </div>
                ) : (
                  <div className="orders-container">
                    {orders.map((order) => (
                      <div key={order.id} className="order-card">
                        <div className="order-header">
                          <div className="order-info">
                            <h3>{order.orderNumber}</h3>
                            <p>Ordered on {new Date(order.date).toLocaleDateString()}</p>
                          </div>
                          <div className="order-actions">
                            <Badge className={`status-badge status-${order.status}`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                            {canCancelOrder(order.status) && (
                              <button
                                className="cancel-button"
                                onClick={() => handleCancelOrder(order.id)}
                                disabled={cancellingOrderId === order.id}
                              >
                                {cancellingOrderId === order.id ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                                ) : (
                                  <X className="h-4 w-4" />
                                )}
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="order-items">
                          {order.items.map((item) => (
                            <div key={item.id} className="order-item">
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="order-item-image"
                              />
                              <div className="order-item-info">
                                <h4>{item.name}</h4>
                                <p>Qty: {item.quantity}</p>
                              </div>
                              <p className="order-item-price">Rs. {item.price.toLocaleString()}</p>
                            </div>
                          ))}
                        </div>

                        <div className="order-footer">
                          <div className="order-footer-info">
                            <p>Payment: {order.paymentMethod}</p>
                            <p className="total">Total: Rs. {order.totalAmount.toLocaleString()}</p>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetails(order)}
                            style={{ 
                              padding: '8px 16px',
                              borderRadius: '6px',
                              fontWeight: '500',
                              fontSize: '14px',
                              height: '36px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              transition: 'all 0.2s ease',
                              backgroundColor: 'transparent',
                              borderColor: '#d1d5db',
                              color: '#374151'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#f9fafb';
                              e.currentTarget.style.borderColor = '#9ca3af';
                              e.currentTarget.style.color = '#111827';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.borderColor = '#d1d5db';
                              e.currentTarget.style.color = '#374151';
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                              <circle cx="12" cy="12" r="3"/>
                            </svg>
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="my-account-tabs-content space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Profile Information
                  </span>
                  <Button variant={isEditingProfile ? 'secondary' : 'outline'} size="sm" onClick={() => setIsEditingProfile(!isEditingProfile)}>
                    <Edit2 className="h-4 w-4 mr-2" />
                    {isEditingProfile ? 'Cancel' : 'Edit'}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="profile-grid">
                  <div className="profile-field">
                    <label>Full Name</label>
                    {isEditingProfile ? (
                      <input
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="profile-input"
                        placeholder="Enter your name"
                      />
                    ) : (
                      <p>{user?.name}</p>
                    )}
                  </div>
                  <div className="profile-field">
                    <label>Email</label>
                    <p>{user?.email}</p>
                  </div>
                  <div className="profile-field">
                    <label>Phone</label>
                    {isEditingProfile ? (
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        className="profile-input"
                        placeholder="Enter your phone number"
                        maxLength={10}
                      />
                    ) : (
                      <p>{profilePhone || 'Not added'}</p>
                    )}
                  </div>
                </div>
                <div className="profile-field">
                  <label>Account Type</label>
                  <p className="capitalize">{user?.role || 'Customer'}</p>
                </div>
                <div className="profile-actions">
                  {isEditingProfile && (
                    <Button onClick={handleSaveProfile}>
                      Save Changes
                    </Button>
                  )}
                  <Button variant="destructive" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="addresses" className="my-account-tabs-content space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Shipping Addresses
                  </span>
                  <Button variant="outline" size="sm" onClick={handleAddAddress}>
                    Add New Address
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses.length === 0 && !isAddressFormOpen ? (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No saved addresses</p>
                    <Button variant="outline" className="mt-4" onClick={handleAddAddress}>
                      Add Your First Address
                    </Button>
                  </div>
                ) : (
                  <div className="address-list">
                    {addresses.map((addressItem, index) => (
                      <div key={index} className="address-card">
                        <p className="address-name">{addressItem.name}</p>
                        <p>{addressItem.address}, {addressItem.city}, {addressItem.state} - {addressItem.pincode}</p>
                        <p>Phone: {addressItem.phone}</p>
                      </div>
                    ))}
                    {isAddressFormOpen && (
                      <div className="address-form-card">
                        <div className="address-grid">
                          <div className="form-field">
                            <label>Name</label>
                            <input
                              value={newAddress.name}
                              onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                              placeholder="Enter your full name"
                            />
                          </div>
                          <div className="form-field">
                            <label>Phone</label>
                            <input
                              type="tel"
                              value={newAddress.phone}
                              onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                              placeholder="Enter your phone number"
                              maxLength={10}
                            />
                          </div>
                          <div className="form-field">
                            <label>Address</label>
                            <input
                              value={newAddress.address}
                              onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                              placeholder="Enter your street address"
                            />
                          </div>
                          <div className="form-field">
                            <label>City</label>
                            <input
                              value={newAddress.city}
                              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                              placeholder="Enter your city"
                            />
                          </div>
                          <div className="form-field">
                            <label>State</label>
                            <input
                              value={newAddress.state}
                              onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                              placeholder="Enter your state"
                            />
                          </div>
                          <div className="form-field">
                            <label>Pincode</label>
                            <input
                              value={newAddress.pincode}
                              onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                              placeholder="Enter your pincode"
                            />
                          </div>
                        </div>
                        <div className="profile-actions" style={{ justifyContent: 'flex-end' }}>
                          <Button variant="outline" onClick={handleCancelAddress}>
                            Cancel
                          </Button>
                          <Button onClick={handleSaveAddress}>
                            Save Address
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />

      {/* Order Receipt Modal */}
      <OrderReceiptModal
        order={selectedOrder}
        isOpen={isReceiptModalOpen}
        onClose={handleCloseReceiptModal}
      />
    </div>
  );
};

export default MyAccount;
