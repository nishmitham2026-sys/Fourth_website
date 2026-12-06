import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/cartContextInstance';
import { STORE_CONFIG } from '../data/booksCatalog';

const CartDrawer = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    cartTotals,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
  } = useCart();

  if (!isCartOpen) return null;

  const amountRemainingForFree = Math.max(
    0,
    STORE_CONFIG.freeDeliveryThreshold - cartTotals.sellingTotal
  );

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout?mode=cart');
  };

  return (
    <div
      className="cart-drawer-backdrop"
      onClick={() => setIsCartOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div
          className="d-flex justify-content-between align-items-center p-4 border-bottom"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div>
            <h5 className="font-serif mb-0 text-gold" style={{ color: 'var(--accent-gold)' }}>
              <i className="bi bi-cart3 me-2"></i>
              Your Cart ({cartTotals.itemCount})
            </h5>
          </div>
          <button
            type="button"
            className="btn-close btn-close-white"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
          ></button>
        </div>

        {/* Free Delivery Progress */}
        {cartItems.length > 0 && (
          <div
            className="px-4 py-2 small"
            style={{
              backgroundColor:
                amountRemainingForFree === 0
                  ? 'rgba(25, 135, 84, 0.15)'
                  : 'rgba(212, 175, 55, 0.08)',
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            {amountRemainingForFree === 0 ? (
              <span className="text-success fw-semibold">
                <i className="bi bi-check-circle-fill me-2"></i>
                Your order qualifies for FREE Delivery!
              </span>
            ) : (
              <span className="text-white-80">
                Add books worth <strong className="text-gold">₹{amountRemainingForFree}</strong> more for{' '}
                <strong className="text-success">FREE Delivery</strong>.
              </span>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-grow-1 overflow-auto p-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-5">
              <i
                className="bi bi-bag-x display-3 mb-3 d-block"
                style={{ color: 'var(--accent-gold)', opacity: 0.7 }}
              ></i>
              <h5 className="font-serif text-white mb-2">Your cart is empty</h5>
              <p className="text-white-50 small mb-4">
                Explore authentic Purandara Dasa compositions &amp; notation books.
              </p>
              <button
                type="button"
                className="btn btn-gold-solid rounded-pill px-4"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/books');
                }}
              >
                Browse Books
              </button>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-4 border"
                  style={{
                    backgroundColor: 'var(--surface-bg)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <div className="d-flex gap-3">
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="rounded-3 flex-shrink-0"
                      style={{ width: '68px', height: '94px', objectFit: 'cover' }}
                    />
                    <div className="flex-grow-1 min-w-0">
                      <h6 className="font-serif text-white mb-1 text-truncate">{item.title}</h6>
                      <p className="small text-white-50 mb-1">{item.binding}</p>
                      <div className="d-flex align-items-baseline gap-2 mb-2">
                        <span className="fw-bold text-white">₹{item.price * item.quantity}</span>
                        <span className="small text-white-50 text-decoration-line-through">
                          ₹{item.mrp * item.quantity}
                        </span>
                      </div>

                      <div className="d-flex flex-wrap align-items-center gap-2">
                        {/* Stepper */}
                        <div
                          className="d-inline-flex align-items-center rounded-pill border px-1"
                          style={{
                            borderColor: 'var(--border-color)',
                            backgroundColor: 'var(--secondary-bg)',
                          }}
                        >
                          <button
                            type="button"
                            className="btn btn-sm text-gold px-2 py-0"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="px-2 small fw-bold text-white">{item.quantity}</span>
                          <button
                            type="button"
                            className="btn btn-sm text-gold px-2 py-0"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn btn-link btn-sm text-white-50 text-decoration-none p-0 ms-1"
                          onClick={() => saveForLater(item.id)}
                        >
                          Save for later
                        </button>

                        <button
                          type="button"
                          className="btn btn-link btn-sm text-danger text-decoration-none p-0 ms-auto"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Price Summary */}
        {cartItems.length > 0 && (
          <div
            className="p-4 border-top"
            style={{
              backgroundColor: 'var(--primary-bg)',
              borderColor: 'var(--border-color)',
            }}
          >
            <div className="d-flex justify-content-between small text-white-50 mb-1">
              <span>Price ({cartTotals.itemCount} items)</span>
              <span>₹{cartTotals.mrpTotal}</span>
            </div>
            <div className="d-flex justify-content-between small text-success mb-1">
              <span>Discount</span>
              <span>- ₹{cartTotals.discount}</span>
            </div>
            <div className="d-flex justify-content-between small text-white-50 mb-2">
              <span>Delivery Charges</span>
              <span className={cartTotals.deliveryFee === 0 ? 'text-success fw-semibold' : ''}>
                {cartTotals.deliveryFee === 0 ? 'FREE' : `₹${cartTotals.deliveryFee}`}
              </span>
            </div>
            <div
              className="d-flex justify-content-between align-items-center pt-2 mb-3 border-top"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <span className="fw-bold text-white fs-5">Total Amount</span>
              <span className="fw-bold text-gold fs-4" style={{ color: 'var(--accent-gold)' }}>
                ₹{cartTotals.grandTotal}
              </span>
            </div>

            {cartTotals.totalSavings > 0 && (
              <div className="small text-success text-center mb-3 fw-semibold">
                You save ₹{cartTotals.totalSavings} on this order!
              </div>
            )}

            <button
              type="button"
              className="btn btn-buy-book w-100 rounded-pill py-3 fw-bold fs-6"
              onClick={handleCheckout}
            >
              Proceed to Buy ({cartTotals.itemCount} {cartTotals.itemCount === 1 ? 'item' : 'items'})
              <i className="bi bi-arrow-right ms-2"></i>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
