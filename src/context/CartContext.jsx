import React, { useState, useEffect, useCallback } from 'react';
import { CartContext } from './cartContextInstance';
import { calculateOrderTotals, getEstimatedDeliveryDate } from '../data/booksCatalog';

const STORAGE_KEYS = {
  CART: 'pd_store_cart_v1',
  SAVED: 'pd_store_saved_v1',
  ADDRESSES: 'pd_store_addresses_v1',
  SELECTED_ADDRESS: 'pd_store_selected_addr_v1',
  ORDERS: 'pd_store_orders_v1',
  BUY_NOW: 'pd_store_buy_now_v1',
};

const safeReadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const safeWriteStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => safeReadStorage(STORAGE_KEYS.CART, []));
  const [savedForLater, setSavedForLater] = useState(() => safeReadStorage(STORAGE_KEYS.SAVED, []));
  const [buyNowItem, setBuyNowItem] = useState(() => safeReadStorage(STORAGE_KEYS.BUY_NOW, null));
  const [addresses, setAddresses] = useState(() => safeReadStorage(STORAGE_KEYS.ADDRESSES, []));
  const [selectedAddressId, setSelectedAddressId] = useState(() =>
    safeReadStorage(STORAGE_KEYS.SELECTED_ADDRESS, null)
  );
  const [orders, setOrders] = useState(() => safeReadStorage(STORAGE_KEYS.ORDERS, []));
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.CART, cartItems);
  }, [cartItems]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.SAVED, savedForLater);
  }, [savedForLater]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.BUY_NOW, buyNowItem);
  }, [buyNowItem]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.SELECTED_ADDRESS, selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  const addToCart = useCallback((book, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      if (existing) {
        return prev.map((item) =>
          item.id === book.id
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { ...book, quantity: Math.min(10, Math.max(1, quantity)) }];
    });
    setSavedForLater((prev) => prev.filter((item) => item.id !== book.id));
  }, []);

  const updateCartQuantity = useCallback((bookId, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== bookId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === bookId ? { ...item, quantity: Math.min(10, nextQty) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((bookId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== bookId));
  }, []);

  const saveForLater = useCallback((bookId) => {
    setCartItems((prev) => {
      const target = prev.find((item) => item.id === bookId);
      if (target) {
        setSavedForLater((saved) =>
          saved.some((s) => s.id === bookId) ? saved : [{ ...target, quantity: 1 }, ...saved]
        );
      }
      return prev.filter((item) => item.id !== bookId);
    });
  }, []);

  const moveToCart = useCallback((bookId) => {
    setSavedForLater((prev) => {
      const target = prev.find((item) => item.id === bookId);
      if (target) {
        setCartItems((cart) =>
          cart.some((c) => c.id === bookId) ? cart : [...cart, { ...target, quantity: 1 }]
        );
      }
      return prev.filter((item) => item.id !== bookId);
    });
  }, []);

  const removeFromSaved = useCallback((bookId) => {
    setSavedForLater((prev) => prev.filter((item) => item.id !== bookId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const startBuyNow = useCallback((book, quantity = 1) => {
    setBuyNowItem({ ...book, quantity: Math.min(10, Math.max(1, quantity)) });
  }, []);

  const updateBuyNowQuantity = useCallback((nextQty) => {
    setBuyNowItem((prev) => {
      if (!prev) return null;
      return { ...prev, quantity: Math.min(10, Math.max(1, nextQty)) };
    });
  }, []);

  const clearBuyNow = useCallback(() => {
    setBuyNowItem(null);
  }, []);

  const addAddress = useCallback((addressInput) => {
    const newId = `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newAddr = {
      ...addressInput,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    setAddresses((prev) => {
      const updated = addressInput.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newAddr, ...updated];
    });
    setSelectedAddressId(newId);
    return newAddr;
  }, []);

  const updateAddress = useCallback((id, addressInput) => {
    setAddresses((prev) =>
      prev.map((addr) => {
        if (addr.id === id) {
          return { ...addr, ...addressInput, updatedAt: new Date().toISOString() };
        }
        return addressInput.isDefault ? { ...addr, isDefault: false } : addr;
      })
    );
    setSelectedAddressId(id);
  }, []);

  const deleteAddress = useCallback(
    (id) => {
      setAddresses((prev) => {
        const remaining = prev.filter((addr) => addr.id !== id);
        if (selectedAddressId === id) {
          setSelectedAddressId(remaining[0]?.id || null);
        }
        return remaining;
      });
    },
    [selectedAddressId]
  );

  const placeOrder = useCallback(({ items, address, paymentDetails, mode = 'cart', giftNote = '' }) => {
    const totals = calculateOrderTotals(items);
    const maxDays = Math.max(...items.map((item) => item.deliveryDays || 3));
    const orderId = `OD-PD-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      estimatedDelivery: getEstimatedDeliveryDate(maxDays),
      status: 'Payment Verification Pending',
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        author: item.author,
        binding: item.binding,
        coverImage: item.coverImage,
        price: item.price,
        mrp: item.mrp,
        quantity: item.quantity,
      })),
      address,
      payment: paymentDetails,
      totals,
      giftNote: giftNote.trim(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    if (mode === 'buy-now') {
      setBuyNowItem(null);
    } else {
      setCartItems([]);
    }

    return newOrder;
  }, []);

  const cancelOrder = useCallback((orderId) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: 'Cancelled', cancelledAt: new Date().toISOString() } : order
      )
    );
  }, []);

  const cartTotals = calculateOrderTotals(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        savedForLater,
        buyNowItem,
        addresses,
        selectedAddressId,
        orders,
        isCartOpen,
        cartTotals,
        setIsCartOpen,
        setSelectedAddressId,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        saveForLater,
        moveToCart,
        removeFromSaved,
        clearCart,
        startBuyNow,
        updateBuyNowQuantity,
        clearBuyNow,
        addAddress,
        updateAddress,
        deleteAddress,
        placeOrder,
        cancelOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
