import React from 'react';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Printer, X } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface ShippingAddress {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

interface OrderReceiptModalProps {
  order: {
    id: string;
    orderNumber: string;
    date: string;
    status: string;
    items: OrderItem[];
    totalAmount: number;
    paymentMethod: string;
    shippingAddress: ShippingAddress;
  };
  isOpen: boolean;
  onClose: () => void;
}

const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({
  order,
  isOpen,
  onClose
}) => {
  if (!order) {
    return null;
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const receiptText = `
ELECTRO MART - ORDER RECEIPT
================================
Order Number: ${order.orderNumber}
Order Date: ${new Date(order.date).toLocaleDateString()}
Status: ${order.status.toUpperCase()}
Payment Method: ${order.paymentMethod.toUpperCase()}

================================
BILLING ADDRESS
================================
${order.shippingAddress.name}
${order.shippingAddress.address}
${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
Phone: ${order.shippingAddress.phone}

================================
ORDER ITEMS
================================
${order.items.map(item => 
  `${item.name} - Qty: ${item.quantity} - Rs. ${item.price.toLocaleString()} = Rs. ${(item.price * item.quantity).toLocaleString()}`
).join('\n')}

================================
PRICE DETAILS
================================
Subtotal: Rs. ${order.totalAmount.toLocaleString()}
GST (18%): Rs. ${Math.round(order.totalAmount * 0.18).toLocaleString()}
Delivery Charges: FREE
--------------------------------
Total Amount: Rs. ${order.totalAmount.toLocaleString()}

================================
Thank you for shopping with Electro Mart!
For any queries, contact: support@electromart.com
    `.trim();

    const blob = new Blob([receiptText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${order.orderNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="receipt-modal" style={{ maxWidth: '600px', maxHeight: '90vh', padding: '0', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
        {/* Header */}
        <div style={{ padding: '24px', borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)', position: 'relative' }}>
          <DialogHeader>
            <DialogTitle style={{ margin: '0', fontSize: '24px', fontWeight: '700', color: '#1e293b', textAlign: 'center' }}>Order Details</DialogTitle>
          </DialogHeader>
          <DialogClose asChild>
            <button style={{ position: 'absolute', top: '18px', right: '18px', width: '38px', height: '38px', borderRadius: '12px', border: '1px solid #e5e7eb', background: '#ffffff', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} aria-label="Close receipt">
              <X className="h-4 w-4" />
            </button>
          </DialogClose>
        </div>
        
        {/* Content */}
        <div style={{ padding: '32px', fontFamily: 'system-ui, -apple-system, sans-serif', background: '#ffffff', maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Order Info */}
          <div style={{ marginBottom: '32px' }}>
            <div style={{ padding: '18px 20px', marginBottom: '16px', background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)', borderRadius: '16px', border: '1px solid #dbeafe', display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'center' }}>
              <div>
                <div style={{ color: '#475569', fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Order ID</div>
                <div style={{ color: '#0f172a', fontSize: '16px', fontWeight: '700' }}>{order.id}</div>
              </div>
              <div style={{ alignSelf: 'flex-start' }}> 
                <span style={{ padding: '8px 14px', borderRadius: '999px', background: '#eef2ff', color: '#3730a3', fontSize: '12px', fontWeight: '700', textTransform: 'capitalize' }}>{order.status}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ padding: '18px 20px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Date</div>
                <div style={{ color: '#1e293b', fontSize: '16px', fontWeight: '700' }}>{new Date(order.date).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>
              <div style={{ padding: '18px 20px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '12px', fontWeight: '600', marginBottom: '6px' }}>Payment Method</div>
                <div style={{ color: '#1e293b', fontSize: '16px', fontWeight: '700', textTransform: 'uppercase' }}>{order.paymentMethod}</div>
              </div>
            </div>
          </div>

          <div style={{ height: '2px', background: 'linear-gradient(90deg, #e2e8f0, #cbd5e1, #e2e8f0)', marginBottom: '32px' }}></div>

          {/* Customer Info */}
          <div style={{ marginBottom: '32px' }}>
            <h4 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Customer Details
            </h4>
            <div style={{ padding: '22px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'grid', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>Name:</span>
                <span style={{ color: '#475569' }}>{order.shippingAddress.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>Phone:</span>
                <span style={{ color: '#475569' }}>{order.shippingAddress.phone}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>Address:</span>
                <span style={{ color: '#475569', textAlign: 'right' }}>{order.shippingAddress.address}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>City:</span>
                <span style={{ color: '#475569' }}>{order.shippingAddress.city}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontWeight: '700', color: '#0f172a' }}>Pincode:</span>
                <span style={{ color: '#475569' }}>{order.shippingAddress.pincode}</span>
              </div>
            </div>
          </div>

          <div style={{ height: '2px', background: 'linear-gradient(90deg, #e2e8f0, #cbd5e1, #e2e8f0)', marginBottom: '32px' }}></div>

          {/* Order Items */}
          <div style={{ marginBottom: '32px' }}>
            <h4 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="21" r="1"/>
                <circle cx="19" cy="21" r="1"/>
                <path d="m2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
              </svg>
              Order Items
            </h4>
            {order.items.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', padding: '20px', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderRadius: '12px', border: '1px solid #e2e8f0', transition: 'all 0.3s ease' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}>
                <div style={{ width: '80px', height: '80px', background: '#ffffff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #e2e8f0', flexShrink: 0, boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                  <img 
                    src={item.image} 
                    alt={item.name}
                    style={{ maxWidth: '70px', maxHeight: '70px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '18px', marginBottom: '6px', color: '#1e293b' }}>{item.name}</div>
                    <div style={{ color: '#64748b', fontSize: '14px', marginBottom: '12px' }}>Quantity: {item.quantity}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>Unit Price: Rs. {item.price.toLocaleString()}</span>
                    <span style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>Rs. {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ height: '2px', background: 'linear-gradient(90deg, #e2e8f0, #cbd5e1, #e2e8f0)', marginBottom: '24px' }}></div>

          {/* Price Breakdown */}
          <div style={{ marginBottom: '32px' }}>
            <h4 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
              Price Breakdown
            </h4>
            <div style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b', fontSize: '16px', fontWeight: '500' }}>Subtotal</span>
                <span style={{ color: '#1e293b', fontSize: '16px', fontWeight: '600' }}>Rs. {order.totalAmount.toLocaleString()}</span>
              </div>
              <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b', fontSize: '16px', fontWeight: '500' }}>GST (18%)</span>
                <span style={{ color: '#1e293b', fontSize: '16px', fontWeight: '600' }}>Rs. {Math.round(order.totalAmount * 0.18).toLocaleString()}</span>
              </div>
              <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b', fontSize: '16px', fontWeight: '500' }}>Delivery Charges</span>
                <span style={{ color: '#1e293b', fontSize: '16px', fontWeight: '600' }}>FREE</span>
              </div>
              <div style={{ padding: '20px', background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', display: 'flex', justifyContent: 'space-between', color: 'white' }}>
                <span style={{ fontSize: '18px', fontWeight: '700' }}>Total Amount</span>
                <span style={{ fontSize: '20px', fontWeight: '700' }}>Rs. {order.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <Button onClick={handleDownload} variant="outline" size="lg" style={{ flex: 1, padding: '16px 24px', borderRadius: '12px', fontWeight: '600', fontSize: '16px', height: '56px', border: '2px solid #2563eb', color: '#2563eb', background: 'transparent', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.color = 'white'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#2563eb'; }}>
              <Download className="h-5 w-5 mr-2" />
              Download Receipt
            </Button>
            <Button onClick={handlePrint} variant="outline" size="lg" style={{ flex: 1, padding: '16px 24px', borderRadius: '12px', fontWeight: '600', fontSize: '16px', height: '56px', border: '2px solid #10b981', color: '#10b981', background: 'transparent', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.currentTarget.style.background = '#10b981'; e.currentTarget.style.color = 'white'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#10b981'; }}>
              <Printer className="h-5 w-5 mr-2" />
              Print Receipt
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderReceiptModal;
