import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TEST_PAYMENT_CONFIG } from '../data/booksCatalog';

const TestPaymentModal = ({ isOpen, onClose }) => {
  const [amountInput, setAmountInput] = useState(TEST_PAYMENT_CONFIG.defaultAmount);
  const [amountError, setAmountError] = useState('');
  const [generatedAmount, setGeneratedAmount] = useState(null);
  const [copied, setCopied] = useState(false);

  // Verify Payment sub-modal state
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyAmount, setVerifyAmount] = useState('');
  const [utr, setUtr] = useState('');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [payerRef, setPayerRef] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifyStage, setVerifyStage] = useState('form'); // 'form' | 'confirm-credit' | 'success' | 'failed'
  const [verifiedAt, setVerifiedAt] = useState('');

  const upiUri = useMemo(() => {
    if (!generatedAmount) return '';
    const params = new URLSearchParams({
      pa: TEST_PAYMENT_CONFIG.upiId,
      pn: TEST_PAYMENT_CONFIG.payeeName,
      am: Number(generatedAmount).toFixed(2),
      cu: 'INR',
      tn: `Test Payment Rs ${generatedAmount}`,
    });
    return `upi://pay?${params.toString()}`;
  }, [generatedAmount]);

  if (!isOpen) return null;

  const handleGenerateQr = (e) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!amountInput.trim() || Number.isNaN(numeric) || numeric <= 0) {
      setAmountError('Please enter a valid amount greater than ₹0 (e.g., 1).');
      return;
    }
    setAmountError('');
    setGeneratedAmount(numeric.toFixed(2));
  };

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(TEST_PAYMENT_CONFIG.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenVerifyModal = () => {
    setVerifyAmount(generatedAmount || amountInput || '1.00');
    setUtr('');
    setPayerRef('');
    setVerifyError('');
    setVerifyStage('form');
    setVerifiedAt('');
    setIsVerifyModalOpen(true);
  };

  const handleCloseVerifyModal = () => {
    setIsVerifyModalOpen(false);
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    setVerifyError('');

    const amtNum = Number(verifyAmount);
    if (!verifyAmount || Number.isNaN(amtNum) || amtNum <= 0) {
      setVerifyError('Please enter the valid amount paid.');
      return;
    }

    const cleanedUtr = utr.trim();
    if (!/^\d{12}$/.test(cleanedUtr)) {
      setVerifyError(
        'UTR must be a 12-digit number (e.g., 634812345678). Check the guide below to locate it in your UPI app.'
      );
      return;
    }

    setVerifyStage('confirm-credit');
  };

  const handleMarkSuccess = () => {
    setVerifiedAt(new Date().toLocaleString('en-IN'));
    setVerifyStage('success');
  };

  const handleMarkFailed = () => {
    setVerifyStage('failed');
  };

  const handleCloseAll = () => {
    setIsVerifyModalOpen(false);
    onClose();
  };

  return (
    <>
      {/* MAIN MODAL: ENTER AMOUNT & GENERATE QR CODE */}
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        style={{ backgroundColor: 'rgba(10, 3, 15, 0.85)', zIndex: 1090 }}
        onClick={handleCloseAll}
        role="dialog"
        aria-modal="true"
        aria-label="Test Payment Method"
      >
        <div
          className="modal-dialog modal-dialog-centered"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content modal-content-custom">
            <div className="modal-header modal-header-custom d-flex justify-content-between align-items-center">
              <div>
                <h5 className="modal-title font-serif text-gold mb-0" style={{ color: 'var(--accent-gold)' }}>
                  <i className="bi bi-qr-code-scan me-2"></i> Test Payment Method
                </h5>
                <div className="small text-white-50">
                  Pay to: {TEST_PAYMENT_CONFIG.upiId}
                </div>
              </div>
              <button type="button" className="btn-close btn-close-white" onClick={handleCloseAll}></button>
            </div>

            <div className="modal-body p-4">
              {/* Step 1: Enter Amount & Generate QR */}
              <form onSubmit={handleGenerateQr} className="mb-3">
                <label htmlFor="testAmountInput" className="form-label small text-white-80 fw-semibold">
                  Enter Amount (₹)
                </label>
                <div className="input-group">
                  <span
                    className="input-group-text border-0 fw-bold"
                    style={{ backgroundColor: 'var(--primary-bg)', color: 'var(--accent-gold)' }}
                  >
                    ₹
                  </span>
                  <input
                    id="testAmountInput"
                    type="number"
                    min="1"
                    step="0.01"
                    className="form-control form-control-custom"
                    placeholder="Enter amount (e.g. 1)"
                    value={amountInput}
                    onChange={(e) => {
                      setAmountInput(e.target.value);
                      setAmountError('');
                    }}
                    required
                  />
                  <button type="submit" className="btn btn-gold-solid px-4 fw-bold">
                    Generate QR Code
                  </button>
                </div>
                {amountError && <div className="small text-danger mt-2">{amountError}</div>}
              </form>

              {/* Step 2: Generated QR Display + Verify Payment Button */}
              {generatedAmount && (
                <div
                  className="p-4 rounded-4 border text-center mt-4"
                  style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                >
                  <div className="small text-white-50 mb-1">Scan to Pay Exactly</div>
                  <div className="fs-3 fw-bold text-gold mb-3" style={{ color: 'var(--accent-gold)' }}>
                    ₹{generatedAmount}
                  </div>

                  <div className="bg-white p-3 rounded-4 d-inline-block shadow mb-3">
                    <QRCodeSVG value={upiUri} size={200} level="M" includeMargin={false} />
                  </div>

                  <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap mb-3">
                    <span className="small text-white-50">UPI ID:</span>
                    <code className="px-2 py-1 rounded bg-dark text-white border" style={{ borderColor: 'var(--border-color)' }}>
                      {TEST_PAYMENT_CONFIG.upiId}
                    </code>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-warning rounded-pill px-2 py-0"
                      onClick={handleCopyUpi}
                    >
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>

                  <div className="d-grid gap-2">
                    <a
                      href={upiUri}
                      className="btn btn-outline-warning btn-sm rounded-pill py-2"
                      style={{ borderColor: 'var(--border-color)', color: 'var(--accent-gold)' }}
                    >
                      <i className="bi bi-phone me-1"></i> Open UPI App (₹{generatedAmount})
                    </a>

                    <button
                      type="button"
                      className="btn btn-buy-book rounded-pill py-2 fw-bold mt-1"
                      onClick={handleOpenVerifyModal}
                    >
                      <i className="bi bi-shield-check me-2"></i> Verify Payment
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SECOND MODAL: VERIFY PAYMENT FORM */}
      {isVerifyModalOpen && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(10, 3, 15, 0.88)', zIndex: 1110 }}
          onClick={handleCloseVerifyModal}
          role="dialog"
          aria-modal="true"
          aria-label="Verify Payment"
        >
          <div
            className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content modal-content-custom">
              <div className="modal-header modal-header-custom d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="modal-title font-serif text-gold mb-0" style={{ color: 'var(--accent-gold)' }}>
                    <i className="bi bi-patch-check me-2"></i> Verify Payment
                  </h5>
                  <div className="small text-white-50">
                    Confirm your UPI payment to {TEST_PAYMENT_CONFIG.upiId}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={handleCloseVerifyModal}
                ></button>
              </div>

              <div className="modal-body p-4">
                {verifyStage === 'form' && (
                  <form onSubmit={handleVerifySubmit}>
                    <div className="mb-3">
                      <label className="form-label small text-white-80 fw-semibold">
                        Amount Paid (₹) <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        className="form-control form-control-custom"
                        value={verifyAmount}
                        onChange={(e) => setVerifyAmount(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-white-80 fw-semibold">
                        12-Digit UTR / UPI Reference Number <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        maxLength={12}
                        className="form-control form-control-custom"
                        placeholder="e.g. 634812345678"
                        value={utr}
                        onChange={(e) => {
                          setUtr(e.target.value.replace(/\D/g, ''));
                          setVerifyError('');
                        }}
                        required
                      />
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-sm-6">
                        <label className="form-label small text-white-80">UPI App Used</label>
                        <select
                          className="form-select form-select-custom"
                          value={upiApp}
                          onChange={(e) => setUpiApp(e.target.value)}
                        >
                          <option value="Google Pay">Google Pay</option>
                          <option value="PhonePe">PhonePe</option>
                          <option value="Paytm">Paytm</option>
                          <option value="Super.money">Super.money</option>
                          <option value="BHIM UPI">BHIM UPI</option>
                          <option value="Other UPI App">Other UPI App</option>
                        </select>
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label small text-white-80">
                          Your Name / UPI ID (Optional)
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-custom"
                          placeholder="e.g. name@okicici"
                          value={payerRef}
                          onChange={(e) => setPayerRef(e.target.value)}
                        />
                      </div>
                    </div>

                    {verifyError && <div className="alert alert-danger py-2 small">{verifyError}</div>}

                    {/* Guide: Where to Find UTR */}
                    <div
                      className="p-3 rounded-4 border mb-3"
                      style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                    >
                      <div className="small fw-bold text-gold mb-2" style={{ color: 'var(--accent-gold)' }}>
                        <i className="bi bi-info-circle-fill me-1"></i> Where to find your 12-digit UTR:
                      </div>
                      <ul className="list-unstyled small text-white-80 mb-0 d-flex flex-column gap-1">
                        <li>
                          <strong>Google Pay:</strong> Tap payment → check <em>UPI transaction ID</em> (12 digits).
                        </li>
                        <li>
                          <strong>PhonePe:</strong> History → tap payment → copy <em>UTR</em> (12 digits).
                        </li>
                        <li>
                          <strong>Paytm:</strong> Balance &amp; History → tap payment → copy <em>UPI Ref No.</em>
                        </li>
                        <li>
                          <strong>Super.money / Bank App:</strong> Transactions → tap payment → copy <em>UTR / RRN</em>.
                        </li>
                      </ul>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-light rounded-pill px-3"
                        onClick={handleCloseVerifyModal}
                      >
                        Back
                      </button>
                      <button type="submit" className="btn btn-buy-book flex-grow-1 rounded-pill py-2 fw-bold">
                        Verify Payment Now
                      </button>
                    </div>
                  </form>
                )}

                {verifyStage === 'confirm-credit' && (
                  <div className="text-center py-2">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning text-dark mb-3"
                      style={{ width: '58px', height: '58px' }}
                    >
                      <i className="bi bi-shield-check fs-3"></i>
                    </span>
                    <h5 className="font-serif text-white mb-2">UTR Format Validated</h5>
                    <p className="small text-white-80 mb-3">
                      Amount: <strong className="text-gold">₹{Number(verifyAmount).toFixed(2)}</strong> · UTR:{' '}
                      <strong className="text-gold">{utr}</strong> ({upiApp})
                    </p>
                    <div
                      className="p-3 rounded-4 border text-start mb-4"
                      style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                    >
                      <p className="small text-white-80 mb-0">
                        Because this uses your personal UPI ID without a bank/gateway backend API, please check{' '}
                        <strong>Super.money / HDFC (0364)</strong> on your phone to confirm{' '}
                        <strong>₹{Number(verifyAmount).toFixed(2)}</strong> was credited, then select:
                      </p>
                    </div>
                    <div className="d-grid gap-2">
                      <button
                        type="button"
                        className="btn btn-success rounded-pill py-2 fw-bold"
                        onClick={handleMarkSuccess}
                      >
                        <i className="bi bi-check-circle-fill me-2"></i>
                        Yes, Amount Received — Payment Successful
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger rounded-pill py-2 fw-semibold"
                        onClick={handleMarkFailed}
                      >
                        <i className="bi bi-x-circle-fill me-2"></i>
                        Not Received — Payment Failed
                      </button>
                    </div>
                  </div>
                )}

                {verifyStage === 'success' && (
                  <div className="text-center py-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white mb-3"
                      style={{ width: '68px', height: '68px' }}
                    >
                      <i className="bi bi-check-lg display-6"></i>
                    </span>
                    <h4 className="font-serif text-success mb-2">Payment Successful!</h4>
                    <p className="small text-white-80 mb-3">
                      Confirmed <strong>₹{Number(verifyAmount).toFixed(2)}</strong> received to{' '}
                      <strong>{TEST_PAYMENT_CONFIG.upiId}</strong>.
                    </p>
                    <div
                      className="p-3 rounded-4 border text-start mb-4"
                      style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                    >
                      <div className="small text-white-50">UTR Reference</div>
                      <div className="fw-bold text-gold mb-2">{utr}</div>
                      <div className="small text-white-50">UPI App</div>
                      <div className="small text-white mb-2">
                        {upiApp}
                        {payerRef ? ` (${payerRef})` : ''}
                      </div>
                      <div className="small text-white-50">Verified At</div>
                      <div className="small text-white">{verifiedAt}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-gold-solid rounded-pill px-5 py-2"
                      onClick={handleCloseAll}
                    >
                      Done
                    </button>
                  </div>
                )}

                {verifyStage === 'failed' && (
                  <div className="text-center py-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger text-white mb-3"
                      style={{ width: '68px', height: '68px' }}
                    >
                      <i className="bi bi-x-lg display-6"></i>
                    </span>
                    <h4 className="font-serif text-danger mb-2">Payment Failed / Not Received</h4>
                    <p className="small text-white-80 mb-4">
                      Payment for <strong>₹{Number(verifyAmount).toFixed(2)}</strong> (UTR: <strong>{utr}</strong>) was
                      not credited. Please check your UPI app transaction status and retry.
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                      <button
                        type="button"
                        className="btn btn-buy-book rounded-pill px-4 fw-bold"
                        onClick={() => setVerifyStage('form')}
                      >
                        Re-enter UTR
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-light rounded-pill px-4"
                        onClick={handleCloseVerifyModal}
                      >
                        Back to QR
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TestPaymentModal;
