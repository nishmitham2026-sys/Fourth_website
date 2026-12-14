import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/cartContextInstance';
import TestPaymentModal from '../components/TestPaymentModal';
import {
  INDIAN_STATES,
  STORE_CONFIG,
  buildUpiUri,
  calculateOrderTotals,
  getEstimatedDeliveryDate,
} from '../data/booksCatalog';

const EMPTY_ADDRESS = {
  fullName: '',
  mobile: '',
  email: '',
  pincode: '',
  houseNo: '',
  area: '',
  landmark: '',
  city: '',
  state: 'Karnataka',
  addressType: 'Home',
  isDefault: true,
};

const Checkout = () => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') === 'buy-now' ? 'buy-now' : 'cart';

  const { user } = useAuth();
  const {
    cartItems,
    buyNowItem,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    updateAddress,
    deleteAddress,
    updateCartQuantity,
    updateBuyNowQuantity,
    placeOrder,
  } = useCart();

  const checkoutItems = useMemo(() => {
    if (mode === 'buy-now') {
      return buyNowItem ? [buyNowItem] : [];
    }
    return cartItems;
  }, [mode, buyNowItem, cartItems]);

  const totals = useMemo(() => calculateOrderTotals(checkoutItems), [checkoutItems]);
  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

  // Step control: 1 = Delivery Address, 2 = Order Summary, 3 = UPI Payment
  const [activeStep, setActiveStep] = useState(selectedAddress ? 2 : 1);
  const [showAddressForm, setShowAddressForm] = useState(addresses.length === 0);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState(() => ({
    ...EMPTY_ADDRESS,
    fullName: user?.username || '',
    email: user?.email || '',
  }));
  const [addressError, setAddressError] = useState('');

  // Order Summary note
  const [giftNote, setGiftNote] = useState('');

  // UPI Payment state
  const [upiMethod, setUpiMethod] = useState('qr'); // 'qr' | 'app'
  const [upiAppUsed, setUpiAppUsed] = useState('Google Pay');
  const [payerUpiInput, setPayerUpiInput] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [utrError, setUtrError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [isTestPaymentOpen, setIsTestPaymentOpen] = useState(false);

  const [orderRef] = useState(
    () => `PD${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}`
  );

  const upiUri = useMemo(
    () =>
      buildUpiUri({
        amount: totals.grandTotal,
        orderRef,
        note: `Purandara Dasa Books ${orderRef}`,
      }),
    [totals.grandTotal, orderRef]
  );

  const handleAddressInput = (e) => {
    const { name, value, type, checked } = e.target;
    setAddressForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setAddressError('');
  };

  const handleOpenNewAddress = () => {
    setEditingAddressId(null);
    setAddressForm({
      ...EMPTY_ADDRESS,
      fullName: user?.username || '',
      email: user?.email || '',
      isDefault: addresses.length === 0,
    });
    setAddressError('');
    setShowAddressForm(true);
  };

  const handleEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setAddressForm({ ...addr });
    setAddressError('');
    setShowAddressForm(true);
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!addressForm.fullName.trim()) {
      setAddressError('Please enter the recipient full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(addressForm.mobile.trim())) {
      setAddressError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(addressForm.pincode.trim())) {
      setAddressError('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (!addressForm.houseNo.trim() || !addressForm.area.trim() || !addressForm.city.trim()) {
      setAddressError('Please complete flat/house no., street/area, and city.');
      return;
    }

    const cleaned = {
      ...addressForm,
      fullName: addressForm.fullName.trim(),
      mobile: addressForm.mobile.trim(),
      email: addressForm.email.trim(),
      pincode: addressForm.pincode.trim(),
      houseNo: addressForm.houseNo.trim(),
      area: addressForm.area.trim(),
      landmark: addressForm.landmark.trim(),
      city: addressForm.city.trim(),
    };

    if (editingAddressId) {
      updateAddress(editingAddressId, cleaned);
    } else {
      addAddress(cleaned);
    }
    setShowAddressForm(false);
    setEditingAddressId(null);
    setActiveStep(2);
  };

  const handleCopyUpiId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(STORE_CONFIG.merchantUpiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  const finalizeOrder = ({ methodLabel, payerUpiId = '', utr }) => {
    const order = placeOrder({
      items: checkoutItems,
      address: selectedAddress,
      mode,
      giftNote,
      paymentDetails: {
        method: 'UPI',
        channel: methodLabel,
        payerUpiId,
        merchantName: STORE_CONFIG.merchantName,
        merchantUpiId: STORE_CONFIG.merchantUpiId,
        utr,
        status: 'Pending Verification',
        submittedAt: new Date().toISOString(),
      },
    });
    setPlacedOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmQrOrAppPayment = (e) => {
    e.preventDefault();
    setUtrError('');
    const cleanedUtr = utrNumber.trim();
    if (!/^[a-zA-Z0-9]{10,22}$/.test(cleanedUtr)) {
      setUtrError('Please enter your 12-digit UPI Reference / UTR ID from your UPI payment receipt.');
      return;
    }
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      finalizeOrder({
        methodLabel: `${upiMethod === 'qr' ? 'UPI QR Scan' : 'UPI App Link'} (${upiAppUsed})`,
        payerUpiId: payerUpiInput.trim(),
        utr: cleanedUtr,
      });
    }, 600);
  };

  // Order Confirmation View
  if (placedOrder) {
    return (
      <div className="fade-in-element">
        <header className="page-header">
          <div className="container">
            <div className="mb-3">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning text-dark"
                style={{ width: '72px', height: '72px' }}
              >
                <i className="bi bi-hourglass-split display-6"></i>
              </span>
            </div>
            <h1 className="font-serif">Order Placed — Pending Verification</h1>
            <p className="text-white-50">
              Thank you for your order. Your UTR has been recorded and your books will be dispatched once we confirm the UPI payment.
            </p>
            <div className="underline-gold"></div>
          </div>
        </header>

        <section className="section-padding" style={{ backgroundColor: 'var(--primary-bg)' }}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-9">
                <div className="card-custom p-4 p-md-5">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-4 mb-4 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                    <div>
                      <div className="small text-white-50">Order ID</div>
                      <h4 className="font-serif text-gold mb-0" style={{ color: 'var(--accent-gold)' }}>
                        {placedOrder.id}
                      </h4>
                    </div>
                    <div className="text-md-end">
                      <div className="small text-white-50">Estimated Delivery</div>
                      <div className="fw-bold text-success fs-5">{placedOrder.estimatedDelivery}</div>
                    </div>
                  </div>

                  <div className="row g-4 mb-4">
                    <div className="col-md-6">
                      <div className="p-3 rounded-4 border h-100" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                        <h6 className="font-serif text-gold mb-2">
                          <i className="bi bi-geo-alt-fill me-2"></i>Delivery Address
                        </h6>
                        <div className="fw-bold text-white">
                          {placedOrder.address.fullName}{' '}
                          <span className="badge bg-secondary ms-1">{placedOrder.address.addressType}</span>
                        </div>
                        <p className="small text-white-80 mb-1">
                          {placedOrder.address.houseNo}, {placedOrder.address.area}
                          {placedOrder.address.landmark ? `, Near ${placedOrder.address.landmark}` : ''}
                        </p>
                        <p className="small text-white-80 mb-1">
                          {placedOrder.address.city}, {placedOrder.address.state} -{' '}
                          <strong>{placedOrder.address.pincode}</strong>
                        </p>
                        <p className="small text-white-50 mb-0">Phone: +91 {placedOrder.address.mobile}</p>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="p-3 rounded-4 border h-100" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                        <h6 className="font-serif text-gold mb-2">
                          <i className="bi bi-qr-code-scan me-2"></i>UPI Payment Receipt
                        </h6>
                        <p className="small text-white-80 mb-1">
                          Paid To: <strong>{placedOrder.payment.merchantName || STORE_CONFIG.merchantName}</strong> ({placedOrder.payment.merchantUpiId})
                        </p>
                        <p className="small text-white-80 mb-1">
                          Channel: <strong>{placedOrder.payment.channel}</strong>
                        </p>
                        {placedOrder.payment.payerUpiId && (
                          <p className="small text-white-80 mb-1">
                            Payer UPI ID: <strong>{placedOrder.payment.payerUpiId}</strong>
                          </p>
                        )}
                        <p className="small text-white-80 mb-1">
                          UPI Ref / UTR: <strong className="text-gold">{placedOrder.payment.utr}</strong>
                        </p>
                        <p className="small text-warning mb-0 fw-bold">
                          <i className="bi bi-clock-history me-1"></i>
                          ₹{placedOrder.totals.grandTotal} — Manual UTR Verification Pending
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Ordered Items */}
                  <h6 className="font-serif text-gold mb-3">Items Ordered</h6>
                  <div className="d-flex flex-column gap-3 mb-4">
                    {placedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-3 border"
                        style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                      >
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="rounded-2"
                            style={{ width: '54px', height: '74px', objectFit: 'cover' }}
                          />
                          <div>
                            <div className="fw-bold text-white">{item.title}</div>
                            <div className="small text-white-50">
                              {item.binding} · Qty: {item.quantity}
                            </div>
                          </div>
                        </div>
                        <div className="fw-bold text-white">₹{item.price * item.quantity}</div>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center pt-3 border-top no-print" style={{ borderColor: 'var(--border-color)' }}>
                    <button
                      type="button"
                      className="btn btn-outline-light rounded-pill px-4"
                      onClick={() => window.print()}
                    >
                      <i className="bi bi-printer me-2"></i> Print Invoice
                    </button>
                    <div className="d-flex flex-wrap gap-2">
                      <Link to="/orders" className="btn btn-gold rounded-pill px-4">
                        <i className="bi bi-box-seam me-2"></i> Track in My Orders
                      </Link>
                      <Link to="/books" className="btn btn-gold-solid rounded-pill px-4">
                        Continue Shopping
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Empty Checkout State
  if (checkoutItems.length === 0) {
    return (
      <div className="fade-in-element">
        <header className="page-header">
          <div className="container">
            <h1 className="font-serif">Checkout</h1>
            <div className="underline-gold"></div>
          </div>
        </header>
        <section className="section-padding" style={{ backgroundColor: 'var(--primary-bg)' }}>
          <div className="container">
            <div className="card-custom p-5 text-center mx-auto" style={{ maxWidth: '580px' }}>
              <i className="bi bi-cart-x display-3 text-gold mb-3 d-block" style={{ color: 'var(--accent-gold)' }}></i>
              <h3 className="font-serif text-white mb-2">No books selected for checkout</h3>
              <p className="text-white-50 mb-4">
                Add books to your cart or click Buy Book on any edition to start checkout.
              </p>
              <Link to="/books" className="btn btn-gold-solid rounded-pill px-5 py-2">
                Explore Books Store
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="fade-in-element">
      <header className="page-header">
        <div className="container">
          <h1 className="font-serif">Secure Checkout</h1>
          <p className="text-white-50">
            Delivery Address &amp; Instant UPI Payment ·{' '}
            {mode === 'buy-now' ? 'Express Buy Book Checkout' : 'Cart Checkout'}
          </p>
          <div className="underline-gold"></div>
        </div>
      </header>

      <section className="section-padding" style={{ backgroundColor: 'var(--primary-bg)' }}>
        <div className="container">
          <div className="row g-4 align-items-start">
            {/* LEFT COLUMN: 3-STEP AMAZON / FLIPKART CHECKOUT */}
            <div className="col-lg-8 d-flex flex-column gap-4">
              {/* STEP 1: DELIVERY ADDRESS */}
              <div className="card-custom">
                <div className="checkout-step-header p-3 p-md-4 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="checkout-step-number"
                      style={{
                        backgroundColor:
                          activeStep === 1 || selectedAddress ? 'var(--accent-gold)' : 'var(--secondary-bg)',
                        color: '#14051e',
                      }}
                    >
                      {selectedAddress && activeStep !== 1 ? <i className="bi bi-check-lg"></i> : '1'}
                    </span>
                    <div>
                      <h5 className="font-serif mb-0 text-white">Delivery Address</h5>
                      {selectedAddress && activeStep !== 1 && (
                        <div className="small text-white-80 mt-1">
                          <strong>{selectedAddress.fullName}</strong> · {selectedAddress.houseNo},{' '}
                          {selectedAddress.area}, {selectedAddress.city}, {selectedAddress.state} -{' '}
                          <strong>{selectedAddress.pincode}</strong> · +91 {selectedAddress.mobile}
                        </div>
                      )}
                    </div>
                  </div>
                  {activeStep !== 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning rounded-pill px-3"
                      onClick={() => setActiveStep(1)}
                    >
                      Change
                    </button>
                  )}
                </div>

                {activeStep === 1 && (
                  <div className="p-3 p-md-4">
                    {/* Saved Addresses List */}
                    {addresses.length > 0 && !showAddressForm && (
                      <div className="d-flex flex-column gap-3 mb-4">
                        {addresses.map((addr) => {
                          const isSelected = selectedAddress?.id === addr.id;
                          return (
                            <div
                              key={addr.id}
                              className="p-3 rounded-4 border"
                              style={{
                                backgroundColor: isSelected
                                  ? 'rgba(212, 175, 55, 0.08)'
                                  : 'var(--surface-bg)',
                                borderColor: isSelected
                                  ? 'var(--accent-gold)'
                                  : 'var(--border-color)',
                                cursor: 'pointer',
                              }}
                              onClick={() => setSelectedAddressId(addr.id)}
                            >
                              <div className="d-flex justify-content-between align-items-start gap-2">
                                <div className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="deliveryAddressRadio"
                                    checked={isSelected}
                                    onChange={() => setSelectedAddressId(addr.id)}
                                  />
                                  <label className="form-check-label ms-1">
                                    <span className="fw-bold text-white me-2">{addr.fullName}</span>
                                    <span className="badge bg-secondary me-2">{addr.addressType}</span>
                                    <span className="text-gold fw-semibold" style={{ color: 'var(--accent-gold)' }}>
                                      +91 {addr.mobile}
                                    </span>
                                  </label>
                                </div>

                                <div className="d-flex gap-2" onClick={(e) => e.stopPropagation()}>
                                  <button
                                    type="button"
                                    className="btn btn-link btn-sm text-gold text-decoration-none p-0"
                                    onClick={() => handleEditAddress(addr)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-link btn-sm text-danger text-decoration-none p-0"
                                    onClick={() => deleteAddress(addr.id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>

                              <p className="small text-white-80 ms-4 mt-2 mb-0">
                                {addr.houseNo}, {addr.area}
                                {addr.landmark ? `, Near ${addr.landmark}` : ''}, {addr.city},{' '}
                                {addr.state} - <strong>{addr.pincode}</strong>
                              </p>

                              {isSelected && (
                                <div className="ms-4 mt-3">
                                  <button
                                    type="button"
                                    className="btn btn-buy-book rounded-pill px-4 py-2 fw-bold"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveStep(2);
                                    }}
                                  >
                                    Deliver Here
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Toggle Add New Address */}
                    {!showAddressForm ? (
                      <button
                        type="button"
                        className="btn btn-gold rounded-pill px-4"
                        onClick={handleOpenNewAddress}
                      >
                        <i className="bi bi-plus-circle me-2"></i> Add a New Delivery Address
                      </button>
                    ) : (
                      <form onSubmit={handleSaveAddress} className="p-3 rounded-4 border" style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <h6 className="font-serif text-gold mb-0">
                            {editingAddressId ? 'Edit Delivery Address' : 'Add a New Delivery Address'}
                          </h6>
                          {addresses.length > 0 && (
                            <button
                              type="button"
                              className="btn btn-sm btn-link text-white-50 text-decoration-none"
                              onClick={() => setShowAddressForm(false)}
                            >
                              Cancel
                            </button>
                          )}
                        </div>

                        {addressError && (
                          <div className="alert alert-danger py-2 small">{addressError}</div>
                        )}

                        <div className="row g-3">
                          <div className="col-md-6">
                            <label className="form-label small text-white-50">
                              Full Name (First &amp; Last name) <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              name="fullName"
                              className="form-control form-control-custom"
                              placeholder="e.g. Ramesh Kulkarni"
                              value={addressForm.fullName}
                              onChange={handleAddressInput}
                              required
                            />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label small text-white-50">
                              10-digit Mobile Number <span className="text-danger">*</span>
                            </label>
                            <input
                              type="tel"
                              name="mobile"
                              maxLength={10}
                              className="form-control form-control-custom"
                              placeholder="e.g. 9876543210"
                              value={addressForm.mobile}
                              onChange={(e) =>
                                setAddressForm((prev) => ({
                                  ...prev,
                                  mobile: e.target.value.replace(/\D/g, ''),
                                }))
                              }
                              required
                            />
                          </div>

                          <div className="col-md-6">
                            <label className="form-label small text-white-50">
                              PIN Code (6 digits) <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              name="pincode"
                              maxLength={6}
                              className="form-control form-control-custom"
                              placeholder="e.g. 560001"
                              value={addressForm.pincode}
                              onChange={(e) =>
                                setAddressForm((prev) => ({
                                  ...prev,
                                  pincode: e.target.value.replace(/\D/g, ''),
                                }))
                              }
                              required
                            />
                          </div>
                          <div className="col-md-6">
                            <label className="form-label small text-white-50">
                              Email (for order updates)
                            </label>
                            <input
                              type="email"
                              name="email"
                              className="form-control form-control-custom"
                              placeholder="buyer@example.com"
                              value={addressForm.email}
                              onChange={handleAddressInput}
                            />
                          </div>

                          <div className="col-12">
                            <label className="form-label small text-white-50">
                              Flat, House no., Building, Company, Apartment <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              name="houseNo"
                              className="form-control form-control-custom"
                              placeholder="e.g. #42, 2nd Floor, Sri Krishna Residency"
                              value={addressForm.houseNo}
                              onChange={handleAddressInput}
                              required
                            />
                          </div>

                          <div className="col-12">
                            <label className="form-label small text-white-50">
                              Area, Street, Sector, Village <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              name="area"
                              className="form-control form-control-custom"
                              placeholder="e.g. 4th Block, Jayanagar"
                              value={addressForm.area}
                              onChange={handleAddressInput}
                              required
                            />
                          </div>

                          <div className="col-md-4">
                            <label className="form-label small text-white-50">Landmark (Optional)</label>
                            <input
                              type="text"
                              name="landmark"
                              className="form-control form-control-custom"
                              placeholder="Near temple / park"
                              value={addressForm.landmark}
                              onChange={handleAddressInput}
                            />
                          </div>
                          <div className="col-md-4">
                            <label className="form-label small text-white-50">
                              Town / City <span className="text-danger">*</span>
                            </label>
                            <input
                              type="text"
                              name="city"
                              className="form-control form-control-custom"
                              placeholder="e.g. Bengaluru"
                              value={addressForm.city}
                              onChange={handleAddressInput}
                              required
                            />
                          </div>
                          <div className="col-md-4">
                            <label className="form-label small text-white-50">
                              State <span className="text-danger">*</span>
                            </label>
                            <select
                              name="state"
                              className="form-select form-select-custom"
                              value={addressForm.state}
                              onChange={handleAddressInput}
                              required
                            >
                              {INDIAN_STATES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="col-12">
                            <label className="form-label small text-white-50 d-block">Address Type</label>
                            <div className="d-flex flex-wrap gap-3">
                              <label className="form-check-label d-flex align-items-center gap-2 small">
                                <input
                                  type="radio"
                                  name="addressType"
                                  value="Home"
                                  checked={addressForm.addressType === 'Home'}
                                  onChange={handleAddressInput}
                                />
                                Home (All day delivery)
                              </label>
                              <label className="form-check-label d-flex align-items-center gap-2 small">
                                <input
                                  type="radio"
                                  name="addressType"
                                  value="Work"
                                  checked={addressForm.addressType === 'Work'}
                                  onChange={handleAddressInput}
                                />
                                Work (Delivery 10 AM - 5 PM)
                              </label>
                            </div>
                          </div>

                          <div className="col-12 mt-3 d-flex gap-2">
                            <button type="submit" className="btn btn-buy-book rounded-pill px-4 py-2 fw-bold">
                              Save and Deliver Here
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* STEP 2: ORDER SUMMARY */}
              <div className="card-custom">
                <div className="checkout-step-header p-3 p-md-4 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="checkout-step-number"
                      style={{
                        backgroundColor:
                          activeStep >= 2 ? 'var(--accent-gold)' : 'var(--secondary-bg)',
                        color: activeStep >= 2 ? '#14051e' : 'var(--text-muted)',
                      }}
                    >
                      {activeStep > 2 ? <i className="bi bi-check-lg"></i> : '2'}
                    </span>
                    <div>
                      <h5 className="font-serif mb-0 text-white">Order Summary</h5>
                      {activeStep !== 2 && (
                        <div className="small text-white-50 mt-1">
                          {totals.itemCount} {totals.itemCount === 1 ? 'book' : 'books'} · Total Payable ₹{totals.grandTotal}
                        </div>
                      )}
                    </div>
                  </div>
                  {activeStep > 2 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning rounded-pill px-3"
                      onClick={() => setActiveStep(2)}
                    >
                      Review
                    </button>
                  )}
                </div>

                {activeStep === 2 && (
                  <div className="p-3 p-md-4">
                    <div className="d-flex flex-column gap-3 mb-4">
                      {checkoutItems.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-4 border d-flex flex-column flex-sm-row gap-3 justify-content-between align-items-sm-center"
                          style={{
                            backgroundColor: 'var(--surface-bg)',
                            borderColor: 'var(--border-color)',
                          }}
                        >
                          <div className="d-flex gap-3 align-items-center">
                            <img
                              src={item.coverImage}
                              alt={item.title}
                              className="rounded-3"
                              style={{ width: '70px', height: '96px', objectFit: 'cover' }}
                            />
                            <div>
                              <h6 className="font-serif text-white mb-1">{item.title}</h6>
                              <p className="small text-white-50 mb-1">
                                {item.binding} · Seller: {STORE_CONFIG.storeName}
                              </p>
                              <div className="d-flex align-items-baseline gap-2 mb-1">
                                <span className="fw-bold text-white fs-5">
                                  ₹{item.price * item.quantity}
                                </span>
                                <span className="small text-white-50 text-decoration-line-through">
                                  ₹{item.mrp * item.quantity}
                                </span>
                                <span className="small text-success fw-semibold">
                                  {Math.round(((item.mrp - item.price) / item.mrp) * 100)}% off
                                </span>
                              </div>
                              <div className="small text-success">
                                <i className="bi bi-truck me-1"></i>
                                Delivery by {getEstimatedDeliveryDate(item.deliveryDays)}
                              </div>
                            </div>
                          </div>

                          <div className="d-flex align-items-center gap-2">
                            <span className="small text-white-50 me-1">Qty:</span>
                            <div
                              className="d-inline-flex align-items-center rounded-pill border px-1"
                              style={{
                                borderColor: 'var(--border-color)',
                                backgroundColor: 'var(--secondary-bg)',
                              }}
                            >
                              <button
                                type="button"
                                className="btn btn-sm text-gold px-2"
                                onClick={() =>
                                  mode === 'buy-now'
                                    ? updateBuyNowQuantity(Math.max(1, item.quantity - 1))
                                    : updateCartQuantity(item.id, item.quantity - 1)
                                }
                              >
                                -
                              </button>
                              <span className="px-2 fw-bold text-white">{item.quantity}</span>
                              <button
                                type="button"
                                className="btn btn-sm text-gold px-2"
                                onClick={() =>
                                  mode === 'buy-now'
                                    ? updateBuyNowQuantity(item.quantity + 1)
                                    : updateCartQuantity(item.id, item.quantity + 1)
                                }
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mb-4">
                      <label className="form-label small text-white-50">
                        Delivery Instructions / Gift Note (Optional)
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-custom"
                        placeholder="e.g. Call before delivery or gift message"
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                      />
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                      <span className="small text-white-50">
                        Order confirmation will be generated after UPI payment.
                      </span>
                      <button
                        type="button"
                        className="btn btn-buy-book rounded-pill px-4 py-2 fw-bold"
                        onClick={() => {
                          if (!selectedAddress) {
                            setActiveStep(1);
                            return;
                          }
                          setActiveStep(3);
                        }}
                      >
                        Continue to UPI Payment <i className="bi bi-arrow-right ms-1"></i>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 3: UPI PAYMENT */}
              <div className="card-custom">
                <div className="checkout-step-header p-3 p-md-4 d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="checkout-step-number"
                      style={{
                        backgroundColor:
                          activeStep === 3 ? 'var(--accent-gold)' : 'var(--secondary-bg)',
                        color: activeStep === 3 ? '#14051e' : 'var(--text-muted)',
                      }}
                    >
                      3
                    </span>
                    <div>
                      <h5 className="font-serif mb-0 text-white">UPI Payment</h5>
                      <div className="small text-white-50">
                        Pay securely via Google Pay, PhonePe, Paytm, BHIM, or any UPI ID
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning rounded-pill px-3"
                      style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
                      onClick={() => setIsTestPaymentOpen(true)}
                    >
                      <i className="bi bi-qr-code me-1"></i> Test Payment Method (₹1)
                    </button>
                    <span className="badge bg-success px-3 py-2 rounded-pill">
                      <i className="bi bi-shield-lock-fill me-1"></i> NPCI UPI
                    </span>
                  </div>
                </div>

                {activeStep === 3 && (
                  <div className="p-3 p-md-4">
                    {/* UPI Method Selector Tabs */}
                    <div className="row g-2 mb-4">
                      <div className="col-sm-6">
                        <button
                          type="button"
                          className={`btn w-100 py-3 rounded-3 text-start px-3 ${
                            upiMethod === 'qr' ? 'btn-gold-solid' : 'btn-outline-light'
                          }`}
                          style={
                            upiMethod === 'qr'
                              ? {}
                              : { borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-bg)' }
                          }
                          onClick={() => setUpiMethod('qr')}
                        >
                          <i className="bi bi-qr-code-scan d-block fs-4 mb-1"></i>
                          <div className="fw-bold small">Scan QR Code &amp; Enter UTR</div>
                          <div className="opacity-75" style={{ fontSize: '0.72rem' }}>
                            Pay to {STORE_CONFIG.merchantName} ({STORE_CONFIG.merchantUpiId})
                          </div>
                        </button>
                      </div>

                      <div className="col-sm-6">
                        <button
                          type="button"
                          className={`btn w-100 py-3 rounded-3 text-start px-3 ${
                            upiMethod === 'app' ? 'btn-gold-solid' : 'btn-outline-light'
                          }`}
                          style={
                            upiMethod === 'app'
                              ? {}
                              : { borderColor: 'var(--border-color)', backgroundColor: 'var(--surface-bg)' }
                          }
                          onClick={() => setUpiMethod('app')}
                        >
                          <i className="bi bi-phone-fill d-block fs-4 mb-1"></i>
                          <div className="fw-bold small">Open UPI App (Mobile) &amp; Enter UTR</div>
                          <div className="opacity-75" style={{ fontSize: '0.72rem' }}>
                            Launch GPay / PhonePe / Paytm directly
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* OPTION 1: QR CODE SCAN + MANUAL UTR */}
                    {upiMethod === 'qr' && (
                      <div className="p-4 rounded-4 border" style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}>
                        <div className="row g-4 align-items-center">
                          <div className="col-md-5 text-center">
                            <div className="bg-white p-2 rounded-4 d-inline-block shadow">
                              <img
                                src={STORE_CONFIG.qrImage}
                                alt={`UPI QR Code for ${STORE_CONFIG.merchantName} (${STORE_CONFIG.merchantUpiId})`}
                                className="img-fluid rounded-3"
                                style={{ maxWidth: '240px', width: '100%', height: 'auto' }}
                              />
                            </div>
                            <div className="small text-white-50 mt-2">
                              Scan with any UPI app (GPay, PhonePe, Paytm, BHIM, iMobile)
                            </div>
                          </div>

                          <div className="col-md-7">
                            <div className="p-3 rounded-3 mb-3 border" style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <span className="small text-white-50">Exact Amount to Pay</span>
                                <span className="fs-3 fw-bold text-gold" style={{ color: 'var(--accent-gold)' }}>
                                  ₹{totals.grandTotal}.00
                                </span>
                              </div>
                              <div className="small text-white-80 mb-1">
                                Payee Name: <strong>{STORE_CONFIG.merchantName}</strong>
                              </div>
                              <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                                <span className="small text-white-50">UPI ID:</span>
                                <code className="px-2 py-1 rounded-2 bg-dark text-white border" style={{ borderColor: 'var(--border-color)' }}>
                                  {STORE_CONFIG.merchantUpiId}
                                </code>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-warning rounded-pill px-3"
                                  onClick={handleCopyUpiId}
                                >
                                  {copiedUpi ? 'Copied!' : 'Copy'}
                                </button>
                              </div>
                            </div>

                            <form onSubmit={handleConfirmQrOrAppPayment}>
                              <div className="row g-2 mb-2">
                                <div className="col-sm-6">
                                  <label className="form-label small text-white-50">UPI App Used</label>
                                  <select
                                    className="form-select form-select-custom"
                                    value={upiAppUsed}
                                    onChange={(e) => setUpiAppUsed(e.target.value)}
                                  >
                                    <option value="Google Pay">Google Pay</option>
                                    <option value="PhonePe">PhonePe</option>
                                    <option value="Paytm">Paytm</option>
                                    <option value="BHIM UPI">BHIM UPI</option>
                                    <option value="ICICI iMobile">ICICI iMobile</option>
                                    <option value="Other UPI App">Other UPI App</option>
                                  </select>
                                </div>
                                <div className="col-sm-6">
                                  <label className="form-label small text-white-50">Your UPI ID (Optional)</label>
                                  <input
                                    type="text"
                                    className="form-control form-control-custom"
                                    placeholder="e.g. yourname@okicici"
                                    value={payerUpiInput}
                                    onChange={(e) => setPayerUpiInput(e.target.value)}
                                  />
                                </div>
                              </div>

                              <label className="form-label small text-white-80 fw-semibold mt-1">
                                Enter 12-digit UPI Reference / UTR Number after paying{' '}
                                <span className="text-danger">*</span>
                              </label>
                              <input
                                type="text"
                                className="form-control form-control-custom mb-1"
                                placeholder="e.g. 412345678901"
                                value={utrNumber}
                                onChange={(e) => {
                                  setUtrNumber(e.target.value.replace(/\s+/g, ''));
                                  setUtrError('');
                                }}
                                required
                              />
                              <div className="small text-white-50 mb-2" style={{ fontSize: '0.78rem' }}>
                                Copy the 12-digit UTR / UPI Transaction Ref from your payment app receipt. Orders are manually verified before dispatch.
                              </div>
                              {utrError && <div className="small text-danger mb-2">{utrError}</div>}

                              <button
                                type="submit"
                                className="btn btn-buy-book w-100 rounded-pill py-2 fw-bold mt-2"
                                disabled={isProcessingPayment}
                              >
                                {isProcessingPayment ? (
                                  <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Submitting Order...
                                  </>
                                ) : (
                                  `Submit UTR & Place Order (₹${totals.grandTotal})`
                                )}
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* OPTION 2: MOBILE UPI APP DEEP LINKS + MANUAL UTR */}
                    {upiMethod === 'app' && (
                      <div className="p-4 rounded-4 border" style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}>
                        <h6 className="font-serif text-white mb-2">
                          Pay ₹{totals.grandTotal} to {STORE_CONFIG.merchantName} ({STORE_CONFIG.merchantUpiId})
                        </h6>
                        <p className="small text-white-50 mb-3">
                          Tap an app button below on mobile to launch UPI payment directly, then enter your 12-digit UTR reference number below to submit your order.
                        </p>

                        <div className="row g-2 mb-4">
                          {[
                            { name: 'Google Pay', icon: 'bi-google', color: '#4285F4' },
                            { name: 'PhonePe', icon: 'bi-phone', color: '#6739B7' },
                            { name: 'Paytm', icon: 'bi-wallet2', color: '#00BAF2' },
                            { name: 'Any UPI App', icon: 'bi-bank', color: '#d4af37' },
                          ].map((app) => (
                            <div key={app.name} className="col-6 col-md-3">
                              <a
                                href={upiUri}
                                onClick={() => setUpiAppUsed(app.name)}
                                className="btn w-100 py-3 rounded-3 border text-white d-flex flex-column align-items-center gap-1"
                                style={{
                                  backgroundColor: 'var(--surface-bg)',
                                  borderColor: 'var(--border-color)',
                                }}
                              >
                                <i className={`bi ${app.icon} fs-4`} style={{ color: app.color }}></i>
                                <span className="small fw-semibold">{app.name}</span>
                              </a>
                            </div>
                          ))}
                        </div>

                        <form onSubmit={handleConfirmQrOrAppPayment}>
                          <div className="row g-2 mb-2" style={{ maxWidth: '540px' }}>
                            <div className="col-sm-6">
                              <label className="form-label small text-white-80 fw-semibold">
                                UPI Reference / UTR Number <span className="text-danger">*</span>
                              </label>
                              <input
                                type="text"
                                className="form-control form-control-custom"
                                placeholder="Enter 12-digit UTR after paying"
                                value={utrNumber}
                                onChange={(e) => {
                                  setUtrNumber(e.target.value.replace(/\s+/g, ''));
                                  setUtrError('');
                                }}
                                required
                              />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small text-white-50">
                                Your UPI ID (Optional)
                              </label>
                              <input
                                type="text"
                                className="form-control form-control-custom"
                                placeholder="e.g. yourname@okicici"
                                value={payerUpiInput}
                                onChange={(e) => setPayerUpiInput(e.target.value)}
                              />
                            </div>
                          </div>
                          {utrError && <div className="small text-danger mb-2">{utrError}</div>}

                          <button
                            type="submit"
                            className="btn btn-buy-book rounded-pill px-5 py-2 fw-bold mt-2"
                            disabled={isProcessingPayment}
                          >
                            {isProcessingPayment ? 'Submitting Order...' : `Submit UTR & Place Order (₹${totals.grandTotal})`}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: STICKY PRICE DETAILS */}
            <div className="col-lg-4">
              <div className="card-custom p-4 position-sticky" style={{ top: '100px' }}>
                <h5
                  className="font-serif text-gold pb-3 mb-3 border-bottom text-uppercase"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--accent-gold)' }}
                >
                  Price Details
                </h5>

                <div className="d-flex justify-content-between mb-2 text-white-80">
                  <span>Price ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</span>
                  <span>₹{totals.mrpTotal}</span>
                </div>

                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount</span>
                  <span>- ₹{totals.discount}</span>
                </div>

                <div className="d-flex justify-content-between mb-3 text-white-80">
                  <span>Delivery Charges</span>
                  <span className={totals.deliveryFee === 0 ? 'text-success fw-semibold' : ''}>
                    {totals.deliveryFee === 0 ? 'FREE' : `₹${totals.deliveryFee}`}
                  </span>
                </div>

                <div
                  className="d-flex justify-content-between align-items-center py-3 border-top border-bottom mb-3"
                  style={{ borderColor: 'var(--border-color)' }}
                >
                  <span className="fw-bold fs-5 text-white">Total Payable</span>
                  <span className="fw-bold fs-4 text-gold" style={{ color: 'var(--accent-gold)' }}>
                    ₹{totals.grandTotal}
                  </span>
                </div>

                {totals.totalSavings > 0 && (
                  <div
                    className="p-2 rounded-3 text-center small fw-semibold text-success mb-3"
                    style={{ backgroundColor: 'rgba(25, 135, 84, 0.14)' }}
                  >
                    You will save ₹{totals.totalSavings} on this order
                  </div>
                )}

                <div className="small text-white-50 d-flex align-items-start gap-2">
                  <i className="bi bi-shield-check text-gold fs-5" style={{ color: 'var(--accent-gold)' }}></i>
                  <span>
                    Safe and Secure UPI Payments. Authentic archival editions packed with care.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <TestPaymentModal
        isOpen={isTestPaymentOpen}
        onClose={() => setIsTestPaymentOpen(false)}
      />
    </div>
  );
};

export default Checkout;
