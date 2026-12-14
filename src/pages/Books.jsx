import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
  BOOKS_CATALOG,
  STORE_CONFIG,
  getEstimatedDeliveryDate,
} from '../data/booksCatalog';
import { useCart } from '../context/cartContextInstance';
import TestPaymentModal from '../components/TestPaymentModal';

const Books = () => {
  const navigate = useNavigate();
  const {
    cartItems,
    savedForLater,
    orders,
    addToCart,
    updateCartQuantity,
    moveToCart,
    removeFromSaved,
    startBuyNow,
    setIsCartOpen,
  } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedBook, setSelectedBook] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState(null);
  const [isTestPaymentOpen, setIsTestPaymentOpen] = useState(false);

  const categories = ['All', ...new Set(BOOKS_CATALOG.map((b) => b.category))];

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = BOOKS_CATALOG.filter((book) => {
      const matchesCategory = selectedCategory === 'All' || book.category === selectedCategory;
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.language.toLowerCase().includes(query) ||
        book.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-low') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [searchQuery, selectedCategory, sortBy]);

  const getCartItem = (bookId) => cartItems.find((item) => item.id === bookId);

  const getDiscountPercent = (mrp, price) => Math.round(((mrp - price) / mrp) * 100);

  const handleAddToCart = (book, qty = 1) => {
    addToCart(book, qty);
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `Added "${book.title}" to Cart`,
      showConfirmButton: false,
      timer: 1800,
      customClass: {
        popup: 'swal2-popup-custom',
        title: 'swal2-title-custom',
      },
    });
  };

  const handleBuyBook = (book, qty = 1) => {
    startBuyNow(book, qty);
    setSelectedBook(null);
    navigate('/checkout?mode=buy-now');
  };

  const handleOpenBookDetail = (book) => {
    setSelectedBook(book);
    setModalQty(1);
    setPincodeResult(null);
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setPincodeResult({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }
    const baseDays = selectedBook?.deliveryDays || 3;
    const isMetro = ['1', '2', '4', '5', '6'].includes(cleaned[0]);
    const etaDays = isMetro ? baseDays : baseDays + 2;
    setPincodeResult({
      valid: true,
      message: `Delivery available to ${cleaned} · Expected by ${getEstimatedDeliveryDate(etaDays)}`,
    });
  };

  return (
    <div className="fade-in-element">
      {/* Page Header */}
      <header className="page-header">
        <div className="container">
          <span
            className="badge rounded-pill px-3 py-2 mb-3 text-uppercase"
            style={{
              backgroundColor: 'rgba(212, 175, 55, 0.14)',
              color: 'var(--accent-gold)',
              border: '1px solid var(--border-color)',
              letterSpacing: '2px',
            }}
          >
            <i className="bi bi-book-half me-2"></i> Official Heritage Book Store
          </span>
          <h1 className="font-serif">Purandara Dasa Books</h1>
          <p className="text-white-50 mx-auto" style={{ maxWidth: '680px' }}>
            Order authentic printed editions with swara notations and lyrics. Fast doorstep delivery across India with instant UPI checkout.
          </p>
          <div className="underline-gold"></div>
        </div>
      </header>

      {/* Store Highlights / Trust Strip */}
      <section style={{ backgroundColor: 'var(--secondary-bg)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container py-3">
          <div className="row g-3 text-center align-items-center">
            <div className="col-6 col-md-3">
              <div className="d-flex align-items-center justify-content-center gap-2 small text-white-80">
                <i className="bi bi-truck text-gold fs-5" style={{ color: 'var(--accent-gold)' }}></i>
                <span>Free Delivery over ₹{STORE_CONFIG.freeDeliveryThreshold}</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="d-flex align-items-center justify-content-center gap-2 small text-white-80">
                <i className="bi bi-qr-code-scan text-gold fs-5" style={{ color: 'var(--accent-gold)' }}></i>
                <span>Instant UPI (GPay / PhonePe / Paytm)</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="d-flex align-items-center justify-content-center gap-2 small text-white-80">
                <i className="bi bi-patch-check-fill text-gold fs-5" style={{ color: 'var(--accent-gold)' }}></i>
                <span>Authentic Archival Print</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="d-flex flex-wrap align-items-center justify-content-center gap-2 small">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-warning rounded-pill px-3"
                  onClick={() => navigate('/orders')}
                  style={{ borderColor: 'var(--border-color)', color: 'var(--accent-gold)' }}
                >
                  <i className="bi bi-box-seam me-1"></i> My Orders ({orders.length})
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-gold-solid rounded-pill px-3"
                  onClick={() => setIsTestPaymentOpen(true)}
                >
                  <i className="bi bi-qr-code me-1"></i> Test Payment Method
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="section-padding" style={{ backgroundColor: 'var(--primary-bg)' }}>
        <div className="container">
          <div className="card-custom p-3 p-md-4 mb-5">
            <div className="row g-3 align-items-center">
              <div className="col-lg-5">
                <div className="input-group">
                  <span
                    className="input-group-text border-0"
                    style={{ backgroundColor: 'var(--surface-bg)', color: 'var(--accent-gold)' }}
                  >
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control form-control-custom border-start-0"
                    placeholder="Search books by title, author, or language..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="col-lg-4">
                <div className="d-flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`btn btn-sm rounded-pill px-3 ${
                        selectedCategory === cat ? 'btn-gold-solid' : 'btn-outline-light'
                      }`}
                      style={
                        selectedCategory === cat
                          ? {}
                          : { borderColor: 'var(--border-color)', color: 'var(--text-white)' }
                      }
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-lg-3 d-flex gap-2 justify-content-lg-end">
                <select
                  className="form-select form-select-custom"
                  aria-label="Sort books"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="rating">Sort: Customer Rating</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Books Grid */}
          {filteredBooks.length === 0 ? (
            <div className="card-custom p-5 text-center">
              <i className="bi bi-journal-x display-4 text-gold mb-3 d-block" style={{ color: 'var(--accent-gold)' }}></i>
              <h4 className="font-serif">No books matched your search</h4>
              <p className="text-white-50 mb-4">Try clearing the search query or selecting all categories.</p>
              <button
                type="button"
                className="btn btn-gold rounded-pill px-4"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredBooks.map((book) => {
                const inCart = getCartItem(book.id);
                const discountPct = getDiscountPercent(book.mrp, book.price);
                const isFreeDelivery = book.price >= STORE_CONFIG.freeDeliveryThreshold;

                return (
                  <div key={book.id} className="col-md-6 col-xl-3">
                    <div className="card-custom h-100 d-flex flex-column">
                      {/* Cover Image Container */}
                      <div
                        className="position-relative overflow-hidden cursor-pointer"
                        style={{ height: '300px', backgroundColor: '#11041a', cursor: 'pointer' }}
                        onClick={() => handleOpenBookDetail(book)}
                      >
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="w-100 h-100 hover-scale"
                          style={{ objectFit: 'cover', transition: 'transform 0.35s ease' }}
                        />
                        {book.badge && (
                          <span
                            className="badge position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill fw-bold"
                            style={{
                              backgroundColor: 'var(--accent-gold)',
                              color: '#14051e',
                              fontSize: '0.75rem',
                            }}
                          >
                            {book.badge}
                          </span>
                        )}
                        <span
                          className="badge position-absolute top-0 end-0 m-3 px-2 py-1 rounded-2 fw-bold"
                          style={{ backgroundColor: '#198754', color: '#fff', fontSize: '0.75rem' }}
                        >
                          {discountPct}% OFF
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 d-flex flex-column flex-grow-1 justify-content-between">
                        <div>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span
                              className="badge rounded-pill px-2 py-1"
                              style={{
                                backgroundColor: 'rgba(212, 175, 55, 0.12)',
                                color: 'var(--accent-gold)',
                                fontSize: '0.72rem',
                              }}
                            >
                              {book.binding}
                            </span>
                            <span className="small d-flex align-items-center gap-1 text-warning">
                              <i className="bi bi-star-fill"></i>
                              <strong>{book.rating}</strong>
                              <span className="text-white-50">({book.reviewsCount})</span>
                            </span>
                          </div>

                          <h5
                            className="font-serif text-white mb-1"
                            style={{ cursor: 'pointer', lineHeight: '1.35' }}
                            onClick={() => handleOpenBookDetail(book)}
                          >
                            {book.title}
                          </h5>
                          <p className="small text-white-50 mb-2">by {book.author}</p>
                          <p className="small text-white-50 mb-3" style={{ fontSize: '0.82rem' }}>
                            <i className="bi bi-translate me-1 text-gold" style={{ color: 'var(--accent-gold)' }}></i>
                            {book.language} · {book.pages} pages
                          </p>
                        </div>

                        <div>
                          {/* Price Block */}
                          <div className="d-flex align-items-baseline gap-2 mb-1">
                            <span className="fs-4 fw-bold text-white">₹{book.price}</span>
                            <span className="text-white-50 text-decoration-line-through small">
                              ₹{book.mrp}
                            </span>
                            <span className="text-success small fw-semibold">
                              Save ₹{book.mrp - book.price}
                            </span>
                          </div>

                          <div className="small text-white-50 mb-3" style={{ fontSize: '0.78rem' }}>
                            {isFreeDelivery ? (
                              <span className="text-success">
                                <i className="bi bi-check-circle-fill me-1"></i>
                                FREE Delivery by {getEstimatedDeliveryDate(book.deliveryDays)}
                              </span>
                            ) : (
                              <span>
                                <i className="bi bi-truck me-1"></i>
                                Delivery by {getEstimatedDeliveryDate(book.deliveryDays)} (Free over ₹{STORE_CONFIG.freeDeliveryThreshold})
                              </span>
                            )}
                          </div>

                          {/* Action Buttons: Add to Cart & Buy Book */}
                          <div className="d-grid gap-2">
                            {inCart ? (
                              <div className="d-flex align-items-center gap-2">
                                <div
                                  className="d-flex align-items-center justify-content-between rounded-pill px-2 py-1 flex-grow-1"
                                  style={{
                                    backgroundColor: 'var(--surface-bg)',
                                    border: '1px solid var(--accent-gold)',
                                  }}
                                >
                                  <button
                                    type="button"
                                    className="btn btn-sm text-gold p-1 px-2"
                                    onClick={() => updateCartQuantity(book.id, inCart.quantity - 1)}
                                    aria-label="Decrease quantity"
                                  >
                                    <i className="bi bi-dash-lg"></i>
                                  </button>
                                  <span className="fw-bold small text-white">
                                    {inCart.quantity} in Cart
                                  </span>
                                  <button
                                    type="button"
                                    className="btn btn-sm text-gold p-1 px-2"
                                    onClick={() => updateCartQuantity(book.id, inCart.quantity + 1)}
                                    aria-label="Increase quantity"
                                  >
                                    <i className="bi bi-plus-lg"></i>
                                  </button>
                                </div>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-warning rounded-pill px-3 py-2"
                                  onClick={() => setIsCartOpen(true)}
                                  title="Open Cart"
                                >
                                  <i className="bi bi-cart-check-fill"></i>
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-add-cart rounded-pill py-2 fw-semibold"
                                onClick={() => handleAddToCart(book, 1)}
                              >
                                <i className="bi bi-cart-plus me-2"></i> Add to Cart
                              </button>
                            )}

                            <button
                              type="button"
                              className="btn btn-buy-book rounded-pill py-2 fw-bold"
                              onClick={() => handleBuyBook(book, inCart ? inCart.quantity : 1)}
                            >
                              <i className="bi bi-lightning-charge-fill me-1"></i> Buy Book
                            </button>

                            <button
                              type="button"
                              className="btn btn-link btn-sm text-white-50 text-decoration-none p-0 mt-1"
                              onClick={() => handleOpenBookDetail(book)}
                            >
                              View Book Details &amp; Pincode Check
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Saved For Later Section */}
          {savedForLater.length > 0 && (
            <div className="mt-5 pt-4 border-top" style={{ borderColor: 'var(--border-color)' }}>
              <h4 className="font-serif mb-4">
                <i className="bi bi-bookmark-heart me-2 text-gold" style={{ color: 'var(--accent-gold)' }}></i>
                Saved for Later ({savedForLater.length})
              </h4>
              <div className="row g-3">
                {savedForLater.map((book) => (
                  <div key={book.id} className="col-md-6 col-lg-4">
                    <div className="card-custom p-3 d-flex align-items-center gap-3">
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="rounded-3"
                        style={{ width: '64px', height: '86px', objectFit: 'cover' }}
                      />
                      <div className="flex-grow-1 min-w-0">
                        <h6 className="font-serif text-white text-truncate mb-1">{book.title}</h6>
                        <div className="small text-gold fw-bold mb-2" style={{ color: 'var(--accent-gold)' }}>
                          ₹{book.price}{' '}
                          <span className="text-white-50 text-decoration-line-through fw-normal ms-1">
                            ₹{book.mrp}
                          </span>
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-gold-solid rounded-pill px-3 py-1"
                            onClick={() => moveToCart(book.id)}
                          >
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary rounded-pill px-2 py-1"
                            onClick={() => removeFromSaved(book.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Amazon / Flipkart Style Product Quick View Modal */}
      {selectedBook && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(10, 3, 15, 0.85)', zIndex: 1060 }}
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom">
                <h5 className="modal-title font-serif text-gold">{selectedBook.title}</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedBook(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-4">
                  {/* Left: Cover */}
                  <div className="col-md-5 text-center">
                    <div
                      className="p-3 rounded-4 border"
                      style={{
                        backgroundColor: 'var(--primary-bg)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <img
                        src={selectedBook.coverImage}
                        alt={selectedBook.title}
                        className="img-fluid rounded-3 shadow"
                        style={{ maxHeight: '420px', objectFit: 'contain' }}
                      />
                    </div>
                  </div>

                  {/* Right: Details, Pincode & Buy Actions */}
                  <div className="col-md-7">
                    <span className="badge bg-warning text-dark rounded-pill px-3 py-1 mb-2 fw-bold">
                      {selectedBook.badge}
                    </span>
                    <h3 className="font-serif text-white mb-1">{selectedBook.title}</h3>
                    <p className="text-gold mb-2" style={{ color: 'var(--accent-gold)' }}>
                      {selectedBook.subtitle}
                    </p>
                    <p className="small text-white-50 mb-3">
                      Author: <strong className="text-white">{selectedBook.author}</strong> · {selectedBook.editor}
                    </p>

                    {/* Rating & Stock */}
                    <div className="d-flex flex-wrap align-items-center gap-3 mb-3 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                      <span className="badge bg-success px-2 py-1">
                        {selectedBook.rating} <i className="bi bi-star-fill ms-1"></i>
                      </span>
                      <span className="small text-white-50">{selectedBook.reviewsCount} Verified Ratings</span>
                      <span className="small text-success fw-semibold">
                        <i className="bi bi-check-circle-fill me-1"></i>
                        In Stock ({selectedBook.stockCount} available)
                      </span>
                    </div>

                    {/* Price */}
                    <div className="d-flex align-items-baseline gap-3 mb-3">
                      <span className="display-6 fw-bold text-white">₹{selectedBook.price}</span>
                      <span className="text-white-50 text-decoration-line-through fs-5">
                        ₹{selectedBook.mrp}
                      </span>
                      <span className="badge bg-success-subtle text-success border border-success px-2 py-1">
                        {getDiscountPercent(selectedBook.mrp, selectedBook.price)}% OFF
                      </span>
                    </div>

                    <p className="text-white-80 small mb-3" style={{ lineHeight: '1.7' }}>
                      {selectedBook.description}
                    </p>

                    {/* Highlights */}
                    <ul className="list-unstyled small text-white-50 mb-4">
                      {selectedBook.highlights.map((item, i) => (
                        <li key={i} className="mb-1">
                          <i className="bi bi-check2-circle text-gold me-2" style={{ color: 'var(--accent-gold)' }}></i>
                          {item}
                        </li>
                      ))}
                    </ul>

                    {/* Specs Grid */}
                    <div className="row g-2 mb-4 small">
                      <div className="col-6 col-sm-3">
                        <div className="p-2 rounded-3 text-center border" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="text-white-50">Binding</div>
                          <div className="fw-bold text-white">{selectedBook.binding}</div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-2 rounded-3 text-center border" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="text-white-50">Pages</div>
                          <div className="fw-bold text-white">{selectedBook.pages}</div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-2 rounded-3 text-center border" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="text-white-50">ISBN</div>
                          <div className="fw-bold text-white text-truncate">{selectedBook.isbn}</div>
                        </div>
                      </div>
                      <div className="col-6 col-sm-3">
                        <div className="p-2 rounded-3 text-center border" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                          <div className="text-white-50">UPI</div>
                          <div className="fw-bold text-success">Accepted</div>
                        </div>
                      </div>
                    </div>

                    {/* Pincode Checker */}
                    <form onSubmit={handleCheckPincode} className="mb-4">
                      <label className="form-label small text-white-50">
                        <i className="bi bi-geo-alt-fill text-gold me-1" style={{ color: 'var(--accent-gold)' }}></i>
                        Check Delivery Availability
                      </label>
                      <div className="input-group" style={{ maxWidth: '340px' }}>
                        <input
                          type="text"
                          maxLength={6}
                          className="form-control form-control-custom"
                          placeholder="Enter 6-digit PIN code"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        />
                        <button type="submit" className="btn btn-gold px-3">
                          Check
                        </button>
                      </div>
                      {pincodeResult && (
                        <div
                          className={`small mt-2 ${
                            pincodeResult.valid ? 'text-success' : 'text-danger'
                          }`}
                        >
                          {pincodeResult.message}
                        </div>
                      )}
                    </form>

                    {/* Quantity + Action Buttons */}
                    <div className="d-flex flex-wrap align-items-center gap-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="small text-white-50">Qty:</span>
                        <select
                          className="form-select form-select-custom py-2"
                          style={{ width: '80px' }}
                          value={modalQty}
                          onChange={(e) => setModalQty(Number(e.target.value))}
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        className="btn btn-add-cart rounded-pill px-4 py-2 fw-semibold"
                        onClick={() => {
                          handleAddToCart(selectedBook, modalQty);
                          setSelectedBook(null);
                        }}
                      >
                        <i className="bi bi-cart-plus me-2"></i> Add to Cart
                      </button>

                      <button
                        type="button"
                        className="btn btn-buy-book rounded-pill px-4 py-2 fw-bold"
                        onClick={() => handleBuyBook(selectedBook, modalQty)}
                      >
                        <i className="bi bi-lightning-charge-fill me-1"></i> Buy Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <TestPaymentModal
        isOpen={isTestPaymentOpen}
        onClose={() => setIsTestPaymentOpen(false)}
      />
    </div>
  );
};

export default Books;
