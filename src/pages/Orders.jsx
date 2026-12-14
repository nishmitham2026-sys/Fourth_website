import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useCart } from '../context/cartContextInstance';
import { BOOKS_CATALOG } from '../data/booksCatalog';

const TRACKING_STEPS = ['UTR Submitted', 'Payment Verified', 'Packed & Shipped', 'Delivered'];

const Orders = () => {
  const navigate = useNavigate();
  const { orders, cancelOrder, addToCart, setIsCartOpen } = useCart();

  const handleCancelOrder = (orderId) => {
    Swal.fire({
      title: 'Cancel Order?',
      text: `Are you sure you want to cancel order ${orderId}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Cancel Order',
      cancelButtonText: 'Keep Order',
      customClass: {
        popup: 'swal2-popup-custom',
        title: 'swal2-title-custom',
        confirmButton: 'btn btn-danger rounded-pill px-4',
        cancelButton: 'btn btn-secondary rounded-pill px-4 ms-2',
      },
      buttonsStyling: false,
    }).then((res) => {
      if (res.isConfirmed) {
        cancelOrder(orderId);
      }
    });
  };

  const handleBuyAgain = (item) => {
    const catalogBook = BOOKS_CATALOG.find((b) => b.id === item.id) || item;
    addToCart(catalogBook, 1);
    setIsCartOpen(true);
  };

  return (
    <div className="fade-in-element">
      <header className="page-header">
        <div className="container">
          <h1 className="font-serif">My Orders</h1>
          <p className="text-white-50">Track your book deliveries, view UPI receipts, and reorder editions</p>
          <div className="underline-gold"></div>
        </div>
      </header>

      <section className="section-padding" style={{ backgroundColor: 'var(--primary-bg)' }}>
        <div className="container">
          {orders.length === 0 ? (
            <div className="card-custom p-5 text-center mx-auto" style={{ maxWidth: '580px' }}>
              <i className="bi bi-box-seam display-3 text-gold mb-3 d-block" style={{ color: 'var(--accent-gold)' }}></i>
              <h3 className="font-serif text-white mb-2">No orders placed yet</h3>
              <p className="text-white-50 mb-4">
                Browse our Purandara Dasa books collection and order with instant UPI payment.
              </p>
              <Link to="/books" className="btn btn-gold-solid rounded-pill px-5 py-2">
                Shop Books Now
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-4">
              {orders.map((order) => {
                const isCancelled = order.status === 'Cancelled';
                return (
                  <div key={order.id} className="card-custom p-4">
                    {/* Top Metadata Bar */}
                    <div
                      className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-4 border-bottom"
                      style={{ borderColor: 'var(--border-color)' }}
                    >
                      <div className="d-flex flex-wrap gap-4">
                        <div>
                          <div className="small text-white-50 text-uppercase">Order Placed</div>
                          <div className="fw-semibold text-white">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </div>
                        </div>
                        <div>
                          <div className="small text-white-50 text-uppercase">Total Paid</div>
                          <div className="fw-bold text-gold" style={{ color: 'var(--accent-gold)' }}>
                            ₹{order.totals.grandTotal} ({order.payment.method})
                          </div>
                        </div>
                        <div>
                          <div className="small text-white-50 text-uppercase">Ship To</div>
                          <div className="fw-semibold text-white">
                            {order.address.fullName} · {order.address.city} ({order.address.pincode})
                          </div>
                        </div>
                      </div>

                      <div className="text-md-end">
                        <div className="small text-white-50">Order # {order.id}</div>
                        <span
                          className={`badge rounded-pill px-3 py-1 mt-1 ${
                            isCancelled
                              ? 'bg-danger'
                              : order.status === 'Payment Verification Pending'
                              ? 'bg-warning text-dark'
                              : 'bg-success'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {/* Tracking Bar */}
                    {!isCancelled && (
                      <div className="mb-4 p-3 rounded-4 border" style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-semibold text-success">
                            <i className="bi bi-truck me-2"></i>
                            Expected Delivery by {order.estimatedDelivery}
                          </span>
                          <span className="small text-white-50">UTR: {order.payment.utr}</span>
                        </div>
                        <div className="row g-2 text-center mt-2">
                          {TRACKING_STEPS.map((step, idx) => (
                            <div key={step} className="col-3">
                              <div
                                className="rounded-pill py-1 small fw-semibold"
                                style={{
                                  backgroundColor:
                                    idx === 0 ? 'var(--accent-gold)' : 'var(--surface-bg)',
                                  color: idx === 0 ? '#14051e' : 'var(--text-muted)',
                                }}
                              >
                                {idx === 0 && <i className="bi bi-check-circle-fill me-1"></i>}
                                {step}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Items in Order */}
                    <div className="d-flex flex-column gap-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 p-3 rounded-3"
                          style={{ backgroundColor: 'var(--surface-bg)' }}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="rounded-2"
                              style={{ width: '60px', height: '82px', objectFit: 'cover' }}
                            />
                            <div>
                              <h6 className="font-serif text-white mb-1">{item.title}</h6>
                              <div className="small text-white-50">
                                {item.binding} · Qty: {item.quantity} · ₹{item.price * item.quantity}
                              </div>
                            </div>
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-gold rounded-pill px-3"
                              onClick={() => handleBuyAgain(item)}
                            >
                              <i className="bi bi-arrow-repeat me-1"></i> Buy Again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer Actions */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3 border-top" style={{ borderColor: 'var(--border-color)' }}>
                      <div className="small text-white-50">
                        Paid via <strong>{order.payment.channel}</strong> · Merchant UPI: {order.payment.merchantUpiId}
                      </div>
                      <div className="d-flex gap-2">
                        {!isCancelled && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => handleCancelOrder(order.id)}
                          >
                            Cancel Order
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-gold-solid rounded-pill px-3"
                          onClick={() => navigate('/books')}
                        >
                          Shop More Books
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Orders;
