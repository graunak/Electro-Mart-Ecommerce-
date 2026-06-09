import React, { useState, useEffect } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { Product } from '@/data/products';
import './AdminDashboard.css';
import './AdminProducts.css';

const API_URL = 'http://localhost:3000/api';

const AdminProducts: React.FC = () => {
  const [productList, setProductList] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', category: '', price: '', originalPrice: '', description: '' });
  const [selectedImages, setSelectedImages] = useState<(string | null)[]>([null, null, null, null]);
  const [imagePreviews, setImagePreviews] = useState<(string | null)[]>([null, null, null, null]);

  // Fetch products from MongoDB on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/products`);
      if (response.ok) {
        const data = await response.json();
        setProductList(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (index: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const newImages = [...selectedImages];
        const newPreviews = [...imagePreviews];
        newImages[index] = result;
        newPreviews[index] = result;
        setSelectedImages(newImages);
        setImagePreviews(newPreviews);
      };
      reader.readAsDataURL(file);
    }
  };

  const openAdd = () => {
    setEditingProduct(null);
    setForm({ name: '', category: '', price: '', originalPrice: '', description: '' });
    setSelectedImages([null, null, null, null]);
    setImagePreviews([null, null, null, null]);
    setErrorMessage(null);
    setSuccessMessage(null);
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({ name: p.name, category: p.category, price: String(p.price), originalPrice: String(p.originalPrice), description: p.description });
    
    // Set existing images
    const existingImages = p.images && p.images.length > 0 ? p.images : [p.image];
    const newSelectedImages: (string | null)[] = [null, null, null, null];
    const newImagePreviews: (string | null)[] = [null, null, null, null];
    
    existingImages.forEach((img, i) => {
      if (i < 4) {
        newSelectedImages[i] = img;
        newImagePreviews[i] = img;
      }
    });
    
    setSelectedImages(newSelectedImages);
    setImagePreviews(newImagePreviews);
    setErrorMessage(null);
    setSuccessMessage(null);
    setShowModal(true);
  };

  const handleSave = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    
    // Validate form
    if (!form.name.trim()) {
      setErrorMessage('Product name is required');
      return;
    }
    if (!form.category.trim()) {
      setErrorMessage('Category is required');
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setErrorMessage('Valid price is required');
      return;
    }

    // Get the first image as main image
    const mainImage = selectedImages[0] || '/Images/Smart-Watch.jpg';
    
    // Get all 4 images for the images array
    const imagesArray = selectedImages.filter(img => img !== null) as string[];
    while (imagesArray.length < 4) {
      imagesArray.push(mainImage);
    }
    
    if (editingProduct) {
      // Update existing product in MongoDB
      try {
        const response = await fetch(`${API_URL}/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            category: form.category,
            price: Number(form.price),
            originalPrice: Number(form.originalPrice) || Number(form.price),
            description: form.description,
            image: mainImage,
            images: imagesArray.slice(0, 4),
          }),
        });

        if (response.ok) {
          const updatedProduct = await response.json();
          setProductList(prev => prev.map(p => p.id === editingProduct.id ? updatedProduct : p));
          setSuccessMessage('Product updated successfully!');
          setTimeout(() => {
            setShowModal(false);
            setSuccessMessage(null);
          }, 1500);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.message || 'Failed to update product');
        }
      } catch (error) {
        console.error('Error updating product:', error);
        setErrorMessage('Error updating product. Please check if the server is running.');
      }
    } else {
      // Create new product in MongoDB
      try {
        const response = await fetch(`${API_URL}/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: form.name,
            category: form.category,
            price: Number(form.price),
            originalPrice: Number(form.originalPrice) || Number(form.price),
            description: form.description,
            image: mainImage,
            images: imagesArray.slice(0, 4),
            rating: 4.0,
            ratingCount: 0,
          }),
        });

        if (response.ok) {
          const newProduct = await response.json();
          setProductList(prev => [...prev, newProduct]);
          setSuccessMessage('Product created successfully!');
          setTimeout(() => {
            setShowModal(false);
            setSuccessMessage(null);
          }, 1500);
        } else {
          const errorData = await response.json();
          setErrorMessage(errorData.message || 'Failed to create product');
        }
      } catch (error) {
        console.error('Error creating product:', error);
        setErrorMessage('Error creating product. Please check if the server is running.');
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setProductList(prev => prev.filter(p => p.id !== id));
      } else {
        alert('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product');
    }
  };

  if (loading) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <div className="admin-content">
          <div className="admin-header">
            <h1>Products</h1>
          </div>
          <div className="admin-body">
            <p>Loading products...</p>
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
          <h1>Products</h1>
        </div>
        <div className="admin-body">
          <div className="admin-products-header">
            <h2>{productList.length} Products</h2>
            <button className="admin-add-btn" onClick={openAdd}>+ Add Product</button>
          </div>
          <div className="admin-products-table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {productList.map(p => (
                  <tr key={p.id}>
                    <td><img src={p.image} alt={p.name} className="admin-table-img" /></td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>₹{p.price.toLocaleString()}</td>
                    <td>{p.rating} ★</td>
                    <td>
                      <div className="admin-table-actions">
                        <button className="admin-edit-btn" onClick={() => openEdit(p)}>Edit</button>
                        <button className="admin-delete-btn" onClick={() => handleDelete(p.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
            <div className="admin-modal-form">
              <div className="admin-modal-field">
                <label>Product Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="admin-modal-field">
                <label>Category</label>
                <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
              </div>
              <div className="admin-modal-field">
                <label>Price (₹)</label>
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="admin-modal-field">
                <label>Original Price (₹)</label>
                <input type="number" value={form.originalPrice} onChange={e => setForm({ ...form, originalPrice: e.target.value })} />
              </div>
              <div className="admin-modal-field">
                <label>Description</label>
                <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="admin-modal-field">
                <label>Product Images (4 images)</label>
                <div className="admin-multiple-images-upload">
                  {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="admin-image-upload-slot">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageSelect(index)} 
                        className="admin-image-input" 
                        id={`image-upload-${index}`} 
                      />
                      <label htmlFor={`image-upload-${index}`} className="admin-image-label">
                        {imagePreviews[index] ? '✓ Image ' + (index + 1) : '📷 Image ' + (index + 1)}
                      </label>
                      {imagePreviews[index] && (
                        <div className="admin-image-preview">
                          <img src={imagePreviews[index]!} alt={`Preview ${index + 1}`} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {errorMessage && (
                <div className="admin-error-message" style={{ color: 'red', marginBottom: 15, padding: 10, background: '#ffe6e6', borderRadius: 5 }}>
                  {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="admin-success-message" style={{ color: 'green', marginBottom: 15, padding: 10, background: '#e6ffe6', borderRadius: 5 }}>
                  {successMessage}
                </div>
              )}
              <div className="admin-modal-actions">
                <button className="admin-modal-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="admin-modal-save" onClick={handleSave}>
                  {editingProduct ? 'Update' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
