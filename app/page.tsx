'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';

// Types (unchanged)
interface Product {
  id: string;
  name: string;
  category: 'tops' | 'trousers' | 'shoes' | 'necklaces' | 'bracelets' | 'accessories';
  price: number;
  sizes: string[];
  length: string;
  fabric: string;
  colors: string[];
  image: string;
}

interface CartItem extends Product {
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

interface OutfitSelection {
  tops?: Product;
  trousers?: Product;
  shoes?: Product;
  necklaces?: Product;
  bracelets?: Product;
  accessories?: Product;
}

interface OverlayTransform {
  x: number; // canvas-relative x (0 = left, 1 = right)
  y: number; // canvas-relative y (0 = top, 1 = bottom)
  scale: number;
  rotate: number;
}

// Sample Products (unchanged)
const sampleProducts: Product[] = [
  // Tops
  { id: 't1', name: 'Classic White Shirt', category: 'tops', price: 45, sizes: ['S', 'M', 'L', 'XL'], length: 'Regular', fabric: 'Cotton', colors: ['White', 'Blue'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cpath fill="none" stroke="%23ddd" stroke-width="2" d="M50,40 Q100,20 150,40 L150,160 Q100,180 50,160 Z"/%3E%3C/svg%3E' },
  { id: 't2', name: 'Casual T-Shirt', category: 'tops', price: 25, sizes: ['S', 'M', 'L'], length: 'Regular', fabric: 'Cotton', colors: ['Black', 'Gray', 'Navy'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cpath fill="none" stroke="%23333" stroke-width="2" d="M60,50 Q100,30 140,50 L140,150 Q100,170 60,150 Z"/%3E%3C/svg%3E' },
  { id: 't3', name: 'Denim Jacket', category: 'tops', price: 85, sizes: ['M', 'L', 'XL'], length: 'Regular', fabric: 'Denim', colors: ['Blue', 'Black'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cpath fill="none" stroke="%234169E1" stroke-width="2" d="M45,35 Q100,15 155,35 L155,165 Q100,185 45,165 Z"/%3E%3C/svg%3E' },
  // Trousers
  { id: 'p1', name: 'Slim Fit Jeans', category: 'trousers', price: 65, sizes: ['28', '30', '32', '34'], length: '32 inch', fabric: 'Denim', colors: ['Blue', 'Black'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cpath fill="none" stroke="%23191970" stroke-width="2" d="M70,60 L70,180 Q100,190 130,180 L130,60 Z"/%3E%3C/svg%3E' },
  { id: 'p2', name: 'Chino Pants', category: 'trousers', price: 55, sizes: ['28', '30', '32', '34'], length: '32 inch', fabric: 'Cotton', colors: ['Beige', 'Navy', 'Olive'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cpath fill="none" stroke="%23D2B48C" stroke-width="2" d="M70,60 L70,180 Q100,190 130,180 L130,60 Z"/%3E%3C/svg%3E' },
  // Shoes
  { id: 's1', name: 'Sneakers', category: 'shoes', price: 75, sizes: ['7', '8', '9', '10', '11'], length: 'Standard', fabric: 'Leather/Mesh', colors: ['White', 'Black'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cellipse fill="none" stroke="%23555" stroke-width="2" cx="100" cy="150" rx="60" ry="20"/%3E%3C/svg%3E' },
  { id: 's2', name: 'Loafers', category: 'shoes', price: 95, sizes: ['7', '8', '9', '10'], length: 'Standard', fabric: 'Leather', colors: ['Brown', 'Black'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cellipse fill="none" stroke="%238B4513" stroke-width="2" cx="100" cy="150" rx="55" ry="18"/%3E%3C/svg%3E' },
  // Accessories
  { id: 'n1', name: 'Silver Chain', category: 'necklaces', price: 35, sizes: ['One Size'], length: '20 inch', fabric: 'Sterling Silver', colors: ['Silver'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Ccircle fill="none" stroke="%23C0C0C0" stroke-width="2" cx="100" cy="100" r="40"/%3E%3C/svg%3E' },
  { id: 'b1', name: 'Leather Bracelet', category: 'bracelets', price: 20, sizes: ['One Size'], length: 'Adjustable', fabric: 'Leather', colors: ['Brown', 'Black'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Crect fill="none" stroke="%234A2511" stroke-width="2" x="60" y="90" width="80" height="20" rx="10"/%3E%3C/svg%3E' },
  { id: 'a1', name: 'Aviator Sunglasses', category: 'accessories', price: 45, sizes: ['One Size'], length: 'Standard', fabric: 'Metal/Glass', colors: ['Gold', 'Silver'], image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Cellipse fill="none" stroke="%23333" stroke-width="2" cx="80" cy="100" rx="25" ry="30"/%3E%3Cellipse fill="none" stroke="%23333" stroke-width="2" cx="120" cy="100" rx="25" ry="30"/%3E%3C/svg%3E' },
];

const FashionApp = () => {
  // State
  const [products] = useState<Product[]>(sampleProducts);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(sampleProducts);
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitSelection>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showTryOn, setShowTryOn] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200]);
  const [colorFilter, setColorFilter] = useState<string>('all');

  // Overlay transforms: { productId → { x, y, scale, rotate } }
  // x/y are normalized (0.0 = left/top, 1.0 = right/bottom)
  const [overlayTransforms, setOverlayTransforms] = useState<Record<string, OverlayTransform>>({});
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);

  // Refs
  const photoInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Filter logic
  useEffect(() => {
    let filtered = products.filter(p => {
      const categoryMatch = categoryFilter === 'all' || p.category === categoryFilter;
      const priceMatch = p.price >= priceRange[0] && p.price <= priceRange[1];
      const colorMatch = colorFilter === 'all' || p.colors.includes(colorFilter);
      return categoryMatch && priceMatch && colorMatch;
    });
    setFilteredProducts(filtered);
  }, [categoryFilter, priceRange, colorFilter, products]);

  // Handlers
  const handleSelectProduct = (product: Product) => {
    setSelectedOutfit(prev => ({
      ...prev,
      [product.category]: prev[product.category]?.id === product.id ? undefined : product
    }));
    
    // Initialize transform at center if new
    if (!overlayTransforms[product.id]) {
      setOverlayTransforms(prev => ({
        ...prev,
        [product.id]: { x: 0.5, y: 0.5, scale: 1, rotate: 0 }
      }));
      setSelectedOverlayId(product.id);
    }
  };

  const addToCart = (product: Product, size: string, color: string) => {
    setCart(prev => {
      const existing = prev.find(item => 
        item.id === product.id && item.selectedSize === size && item.selectedColor === color
      );
      if (existing) {
        return prev.map(item => 
          item.id === product.id && item.selectedSize === size && item.selectedColor === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, selectedSize: size, selectedColor: color, quantity: 1 }];
    });
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    const order = {
      id: Date.now().toString(),
      items: cart,
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      date: new Date().toISOString()
    };
    const orders = JSON.parse(localStorage.getItem('fashionOrders') || '[]');
    orders.push(order);
    localStorage.setItem('fashionOrders', JSON.stringify(orders));
    alert(`Order placed successfully! Total: $${order.total}\nOrder ID: ${order.id}`);
    setCart([]);
    setShowCart(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        alert('Please upload JPG or PNG.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedPhoto(event.target?.result as string);
        setShowTryOn(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Redraw canvas with current state
  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgRef.current || !uploadedPhoto) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    const maxWidth = 600;
    const scaleFactor = img.width > maxWidth ? maxWidth / img.width : 1;
    const canvasWidth = img.width * scaleFactor;
    const canvasHeight = img.height * scaleFactor;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

    // Draw each selected product
    Object.entries(selectedOutfit).forEach(([_, product]) => {
      if (!product) return;
      const transform = overlayTransforms[product.id] || { x: 0.5, y: 0.5, scale: 1, rotate: 0 };
      
      const itemImg = new Image();
      itemImg.src = product.image;
      itemImg.onload = () => {
        ctx.save();
        ctx.globalAlpha = 0.85;
        
        // Convert normalized coords to canvas coords
        const canvasX = transform.x * canvasWidth;
        const canvasY = transform.y * canvasHeight;
        
        ctx.translate(canvasX, canvasY);
        ctx.rotate((transform.rotate * Math.PI) / 180);
        ctx.scale(transform.scale, transform.scale);
        ctx.drawImage(itemImg, -itemImg.width / 2, -itemImg.height / 2, itemImg.width, itemImg.height);
        ctx.restore();
      };
    });
  }, [selectedOutfit, overlayTransforms, uploadedPhoto]);

  // Initialize image and transforms on upload
  useEffect(() => {
    if (!showTryOn || !uploadedPhoto) return;

    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      redrawCanvas();
    };
    img.src = uploadedPhoto;
  }, [showTryOn, uploadedPhoto]);

  // Enhanced drag for all items
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDragging = false;
    let currentDraggingId: string | null = null;
    let lastX = 0;
    let lastY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let animationFrameId: number;

    const handleMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Find closest item within 100px
      let closestId: string | null = null;
      let minDistance = 100;

      Object.entries(selectedOutfit).forEach(([_, product]) => {
        if (!product) return;
        const transform = overlayTransforms[product.id];
        if (!transform) return;

        const canvasX = transform.x * canvas.width;
        const canvasY = transform.y * canvas.height;
        const distance = Math.sqrt((x - canvasX) ** 2 + (y - canvasY) ** 2);
        
        if (distance < minDistance) {
          minDistance = distance;
          closestId = product.id;
        }
      });

      if (closestId) {
        isDragging = true;
        currentDraggingId = closestId;
        lastX = x;
        lastY = y;
        velocityX = 0;
        velocityY = 0;
        setSelectedOverlayId(closestId);
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !currentDraggingId) return;
      const rect = canvas.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      // Calculate normalized coords
      const dx = (currentX - lastX) / canvas.width;
      const dy = (currentY - lastY) / canvas.height;

      setOverlayTransforms(prev => {
        if (!currentDraggingId) return prev;
        const current = prev[currentDraggingId];
        if (!current) return prev;
        return {
          ...prev,
          [currentDraggingId as string]: {
            ...current,
            x: Math.max(0, Math.min(1, current.x + dx)),
            y: Math.max(0, Math.min(1, current.y + dy)),
          }
        };
      });

      velocityX = dx * 5;
      velocityY = dy * 5;
      lastX = currentX;
      lastY = currentY;
      redrawCanvas();
    };

    const handleMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;

      const applyMomentum = () => {
        if (!currentDraggingId) return;
        if (Math.abs(velocityX) < 0.001 && Math.abs(velocityY) < 0.001) return;
        
        setOverlayTransforms(prev => {
          if (!currentDraggingId) return prev;
          const current = prev[currentDraggingId];
          if (!current) return prev;
          const newX = Math.max(0, Math.min(1, current.x + velocityX));
          const newY = Math.max(0, Math.min(1, current.y + velocityY));
          return {
            ...prev,
            [currentDraggingId]: {
              ...current,
              x: newX,
              y: newY,
            }
          };
        });
        
        velocityX *= 0.85;
        velocityY *= 0.85;
        redrawCanvas();
        
        if (Math.abs(velocityX) > 0.001 || Math.abs(velocityY) > 0.001) {
          animationFrameId = requestAnimationFrame(applyMomentum);
        }
      };
      
      animationFrameId = requestAnimationFrame(applyMomentum);
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [redrawCanvas, overlayTransforms, selectedOutfit]);

  // Redraw when transforms change
  useEffect(() => {
    if (uploadedPhoto) {
      redrawCanvas();
    }
  }, [overlayTransforms, redrawCanvas, uploadedPhoto]);

  const getProductById = (id: string) => {
    return sampleProducts.find(p => p.id === id);
  };

  return (
    <div style={{
      fontFamily: 'Inter, system-ui, sans-serif',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      padding: '20px',
      boxSizing: 'border-box',
      maxWidth: '1400px',
      margin: '0 auto'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(255, 255, 255, 0.7)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        padding: '20px 40px',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(31, 38, 135, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.4)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h1 style={{ margin: 0, color: '#495057', fontSize: '28px', fontWeight: '700' }}>👗 Fashion Studio</h1>
        <button
          onClick={() => setShowCart(!showCart)}
          style={{
            background: 'rgba(52, 152, 219, 0.95)',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(52, 152, 219, 0.25)'
          }}
        >
          🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </button>
      </header>

      <div style={{ 
        display: 'flex', 
        gap: '24px'
      }}>
        {/* Sidebar */}
        <aside style={{
          width: '280px',
          background: 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          padding: '24px',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(31, 38, 135, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.5)',
          height: 'fit-content'
        }}>
          <h2 style={{ marginTop: 0, color: '#495057', fontSize: '20px', fontWeight: '600' }}>Filters</h2>
          
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#6c757d' }}>
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #e0e0e0',
                fontSize: '14px',
                background: 'rgba(248, 249, 250, 0.7)',
                backdropFilter: 'blur(5px)'
              }}
            >
              <option value="all">All Categories</option>
              <option value="tops">Tops</option>
              <option value="trousers">Trousers</option>
              <option value="shoes">Shoes</option>
              <option value="necklaces">Necklaces</option>
              <option value="bracelets">Bracelets</option>
              <option value="accessories">Accessories</option>
            </select>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#6c757d' }}>
              Price Range: ${priceRange[0]} - ${priceRange[1]}
            </label>
            <input
              type="range"
              min="0"
              max="200"
              value={priceRange[1]}
              onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: '600', color: '#6c757d' }}>
              Color
            </label>
            <select
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #e0e0e0',
                fontSize: '14px',
                background: 'rgba(248, 249, 250, 0.7)',
                backdropFilter: 'blur(5px)'
              }}
            >
              <option value="all">All Colors</option>
              <option value="White">White</option>
              <option value="Black">Black</option>
              <option value="Blue">Blue</option>
              <option value="Gray">Gray</option>
              <option value="Brown">Brown</option>
              <option value="Beige">Beige</option>
            </select>
          </div>

          <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid rgba(230, 230, 230, 0.7)' }}>
            <button
              onClick={() => photoInputRef.current?.click()}
              style={{
                width: '100%',
                background: 'rgba(155, 89, 182, 0.95)',
                color: 'white',
                border: 'none',
                padding: '14px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600',
                marginBottom: '10px',
                boxShadow: '0 4px 12px rgba(155, 89, 182, 0.25)'
              }}
            >
              📸 Try It On
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
            
            {showTryOn && (
              <button
                onClick={() => setShowTryOn(false)}
                style={{
                  width: '100%',
                  background: 'rgba(231, 76, 60, 0.95)',
                  color: 'white',
                  border: 'none',
                  padding: '10px',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  boxShadow: '0 4px 12px rgba(231, 76, 60, 0.25)'
                }}
              >
                Close Preview
              </button>
            )}
          </div>

          {/* Overlay Controls */}
          {showTryOn && selectedOverlayId && (
            <div style={{
              marginTop: '20px',
              padding: '16px',
              background: 'rgba(240, 248, 255, 0.8)',
              borderRadius: '12px',
              border: '1px solid rgba(137, 196, 244, 0.5)',
              boxShadow: '0 4px 12px rgba(137, 196, 244, 0.1)'
            }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '15px', color: '#2980b9', fontWeight: '600' }}>
                Adjust: {getProductById(selectedOverlayId)?.name}
              </h3>
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>Scale: {overlayTransforms[selectedOverlayId]?.scale.toFixed(2)}</label>
                <input
                  type="range"
                  min="0.1"
                  max="3"
                  step="0.1"
                  value={overlayTransforms[selectedOverlayId]?.scale || 1}
                  onChange={(e) => {
                    const scale = parseFloat(e.target.value);
                    setOverlayTransforms(prev => ({
                      ...prev,
                      [selectedOverlayId]: { ...prev[selectedOverlayId], scale }
                    }));
                  }}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500' }}>Rotate: {overlayTransforms[selectedOverlayId]?.rotate}°</label>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={overlayTransforms[selectedOverlayId]?.rotate || 0}
                  onChange={(e) => {
                    const rotate = parseInt(e.target.value);
                    setOverlayTransforms(prev => ({
                      ...prev,
                      [selectedOverlayId]: { ...prev[selectedOverlayId], rotate }
                    }));
                  }}
                  style={{ width: '100%' }}
                />
              </div>
              <div style={{ marginTop: '12px', fontSize: '12px', color: '#6c757d', fontWeight: '500' }}>
                🖱️ Drag any item to move (click to select)
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1 }}>
          {/* Outfit Preview */}
          <section style={{
            background: 'rgba(255, 255, 255, 0.75)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            padding: '24px',
            borderRadius: '16px',
            marginBottom: '24px',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.5)'
          }}>
            <h2 style={{ marginTop: 0, color: '#495057', fontSize: '20px', fontWeight: '600' }}>Your Outfit</h2>
            
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {Object.entries(selectedOutfit).map(([category, product]) => (
                product && (
                  <div
                    key={category}
                    style={{
                      background: 'rgba(248, 249, 250, 0.7)',
                      padding: '16px',
                      borderRadius: '12px',
                      minWidth: '140px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      border: selectedOverlayId === product.id ? '2px solid #3498db' : '1px solid rgba(220, 220, 220, 0.7)',
                      transition: 'all 0.2s ease'
                    }}
                    onClick={() => setSelectedOverlayId(product.id)}
                  >
                    <img src={product.image} alt={product.name} style={{ width: '100px', height: '100px', objectFit: 'contain', borderRadius: '8px' }} />
                    <p style={{ margin: '8px 0 4px', fontSize: '14px', fontWeight: '600', color: '#495057' }}>{product.name}</p>
                    <p style={{ margin: 0, color: '#27ae60', fontSize: '16px', fontWeight: '700' }}>${product.price}</p>
                  </div>
                )
              ))}
              
              {Object.keys(selectedOutfit).length === 0 && (
                <p style={{ color: '#adb5bd', fontSize: '16px', fontWeight: '500' }}>Select items below to build your outfit...</p>
              )}
            </div>
            
            {Object.keys(selectedOutfit).length > 0 && (
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <strong style={{ fontSize: '18px', color: '#495057', fontWeight: '600' }}>
                  Total: ${Object.values(selectedOutfit).reduce((sum, p) => sum + (p?.price || 0), 0)}
                </strong>
                <button
                  onClick={() => {
                    Object.values(selectedOutfit).forEach(product => {
                      if (product) addToCart(product, product.sizes[0], product.colors[0]);
                    });
                    alert('Outfit added to cart!');
                  }}
                  style={{
                    background: 'rgba(39, 174, 96, 0.95)',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '15px',
                    fontWeight: '600',
                    boxShadow: '0 4px 12px rgba(39, 174, 96, 0.25)'
                  }}
                >
                  Add Outfit to Cart
                </button>
              </div>
            )}
          </section>

          {/* Try On Canvas */}
          {showTryOn && uploadedPhoto && (
            <section style={{
              background: 'rgba(255, 255, 255, 0.75)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              padding: '24px',
              borderRadius: '16px',
              marginBottom: '24px',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.5)'
            }}>
              <h2 style={{ marginTop: 0, color: '#495057', fontSize: '20px', fontWeight: '600' }}>Try It On Preview</h2>
              <canvas
                ref={canvasRef}
                style={{
                  maxWidth: '100%',
                  border: '1px solid rgba(220, 220, 220, 0.7)',
                  borderRadius: '12px',
                  background: 'rgba(248, 249, 250, 0.8)',
                  cursor: 'grab',
                  display: 'block'
                }}
              />
              <p style={{ marginTop: '15px', color: '#6c757d', fontSize: '14px', fontWeight: '500' }}>
                Click any item to select, then drag to move. Use controls to scale/rotate.
              </p>
            </section>
          )}

          {/* Products Grid */}
          <section style={{
            background: 'rgba(255, 255, 255, 0.75)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(31, 38, 135, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.5)'
          }}>
            <h2 style={{ marginTop: 0, color: '#495057', fontSize: '20px', fontWeight: '600' }}>Browse Products ({filteredProducts.length})</h2>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '20px'
            }}>
              {filteredProducts.map(product => {
                const isSelected = selectedOutfit[product.category]?.id === product.id;
                return (
                  <div
                    key={product.id}
                    style={{
                      border: isSelected ? '2px solid #3498db' : '1px solid rgba(220, 220, 220, 0.7)',
                      borderRadius: '12px',
                      padding: '16px',
                      background: isSelected ? 'rgba(235, 245, 251, 0.7)' : 'rgba(248, 249, 250, 0.7)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      position: 'relative'
                    }}
                    onClick={() => handleSelectProduct(product)}
                  >
                    {isSelected && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: '#3498db',
                        color: 'white',
                        borderRadius: '50%',
                        width: '28px',
                        height: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        boxShadow: '0 2px 6px rgba(52, 152, 219, 0.3)'
                      }}>
                        ✓
                      </div>
                    )}
                    
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'contain',
                        borderRadius: '10px',
                        background: 'rgba(240, 245, 250, 0.7)'
                      }}
                    />
                    
                    <h3 style={{ margin: '12px 0 8px', fontSize: '16px', color: '#495057', fontWeight: '600' }}>{product.name}</h3>
                    <p style={{ margin: '4px 0', color: '#27ae60', fontSize: '20px', fontWeight: '700' }}>${product.price}</p>
                    
                    <div style={{ fontSize: '13px', color: '#6c757d', marginTop: '10px' }}>
                      <p style={{ margin: '4px 0' }}><strong>Sizes:</strong> {product.sizes.join(', ')}</p>
                      <p style={{ margin: '4px 0' }}><strong>Fabric:</strong> {product.fabric}</p>
                      <p style={{ margin: '4px 0' }}><strong>Length:</strong> {product.length}</p>
                      <p style={{ margin: '4px 0' }}><strong>Colors:</strong> {product.colors.join(', ')}</p>
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, product.sizes[0], product.colors[0]);
                        alert(`${product.name} added to cart!`);
                      }}
                      style={{
                        width: '100%',
                        background: 'rgba(52, 152, 219, 0.95)',
                        color: 'white',
                        border: 'none',
                        padding: '10px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        marginTop: '12px',
                        fontSize: '14px',
                        fontWeight: '600',
                        boxShadow: '0 3px 8px rgba(52, 152, 219, 0.2)'
                      }}
                    >
                      Add to Cart
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.4)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(15px)',
            WebkitBackdropFilter: 'blur(15px)',
            padding: '30px',
            borderRadius: '16px',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.6)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, color: '#495057', fontSize: '22px', fontWeight: '700' }}>Shopping Cart</h2>
              <button
                onClick={() => setShowCart(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: '#6c757d',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(220, 220, 220, 0.3)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                ×
              </button>
            </div>
            
            {cart.length === 0 ? (
              <p style={{ color: '#adb5bd', textAlign: 'center', padding: '40px 0', fontSize: '16px', fontWeight: '500' }}>Your cart is empty</p>
            ) : (
              <>
                {cart.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '15px',
                    padding: '16px',
                    borderBottom: '1px solid rgba(220, 220, 220, 0.7)',
                    alignItems: 'center'
                  }}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'contain',
                        borderRadius: '10px',
                        background: 'rgba(240, 245, 250, 0.7)'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 8px', color: '#495057', fontSize: '16px', fontWeight: '600' }}>{item.name}</h4>
                      <p style={{ margin: '4px 0', fontSize: '13px', color: '#6c757d' }}>
                        Size: {item.selectedSize} | Color: {item.selectedColor}
                      </p>
                      <p style={{ margin: '4px 0', fontSize: '13px', color: '#6c757d' }}>
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, color: '#27ae60', fontSize: '18px', fontWeight: '700' }}>
                        ${item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
                
                <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '2px solid rgba(230, 230, 230, 0.7)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <strong style={{ fontSize: '20px', color: '#495057', fontWeight: '700' }}>Total:</strong>
                    <strong style={{ fontSize: '24px', color: '#27ae60', fontWeight: '800' }}>
                      ${cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)}
                    </strong>
                  </div>
                  
                  <button
                    onClick={handleCheckout}
                    style={{
                      width: '100%',
                      background: 'rgba(39, 174, 96, 0.95)',
                      color: 'white',
                      border: 'none',
                      padding: '15px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: '700',
                      boxShadow: '0 5px 15px rgba(39, 174, 96, 0.3)'
                    }}
                  >
                    Checkout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FashionApp;