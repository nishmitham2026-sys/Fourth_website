import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TEST_PAYMENT_CONFIG } from '../data/booksCatalog';

const TestPaymentModal = ({ isOpen, onClose }) => {
  const [qrMode, setQrMode] = useState('uploaded'); // 'uploaded' | 'autofill'
  const [utr, setUtr] = useState('');
  const [utrError, setUtrError] = useState('');
  const [copied, setCopied] = useState(false);
  const [stage, setStage] = useState('pay'); // 'pay' | 'confirm-credit' | 'success' | 'failed'
  const [verifiedAt, setVerifiedAt] = useState('');

  const testUpiUri = useMemo(() => {
    const params = new URLSearchParams({
      pa: TEST_PAYMENT_CONFIG.upiId,
      pn: TEST_PAYMENT_CONFIG.payeeName,
      am: TEST_PAYMENT_CONFIG.amount.toFixed(2),
      cu: 'INR',
      tn: 'Test Payment 1Rs',
    });
    return `upi://pay?${params.toString()}`;
  }, []);

  if (!isOpen) return null;

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(TEST_PAYMENT_CONFIG.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCheckUtr = (e) => {
    e.preventDefault();
    const cleaned = utr.trim();
    setUtrError('');
    if (!/^\d{12}$/.test(cleaned)) {
      setUtrError(
        'UTR must be a valid 12-digit number (for example: 634812345678). Check the guide below to find it in your UPI app.'
      );
      return;
    }
    setStage('confirm-credit');
  };

  const handleMarkSuccess = () => {
    setVerifiedAt(new Date().toLocaleString('en-IN'));
    setStage('success');
  };

  const handleMarkFailed = () => {
    setStage('failed');
  };

  const handleReset = () => {
    setUtr('');
    setUtrError('');
    setStage('pay');
    setVerifiedAt('');
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(10, 3, 15, 0.88)', zIndex: 1090 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Test Payment Method"
    >
      <div
        className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content modal-content-custom">
          <div className="modal-header modal-header-custom d-flex justify-content-between align-items-center">
            <div>
              <h5 className="modal-title font-serif text-gold mb-0" style={{ color: 'var(--accent-gold)' }}>
                <i className="bi bi-flask me-2"></i> Test Payment Method (₹1.00)
              </h5>
              <div className="small text-white-50">
                Test live UPI QR scan &amp; manual UTR verification with ₹1
              </div>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body p-4">
            {/* STAGE 1: QR CODE + ENTER UTR */}
            {stage === 'pay' && (
              <div className="row g-4 align-items-start">
                {/* Left: Personal QR Code with ₹1 Demand */}
                <div className="col-md-5 text-center">
                  <div
                    className="p-2 rounded-pill mb-3 fw-bold small"
                    style={{
                      backgroundColor: 'rgba(212, 175, 55, 0.16)',
                      color: 'var(--accent-gold)',
                      border: '1px solid var(--accent-gold)',
                    }}
                  >
                    Demand Amount: ₹{TEST_PAYMENT_CONFIG.amount}.00
                  </div>

                  <div className="bg-white p-2 rounded-4 d-inline-block shadow mb-2">
                    {qrMode === 'uploaded' ? (
                      <img
                        src={TEST_PAYMENT_CONFIG.qrImage}
                        alt={`Personal Test UPI QR (${TEST_PAYMENT_CONFIG.upiId})`}
                        className="img-fluid rounded-3"
                        style={{ maxHeight: '290px', objectFit: 'contain' }}
                      />
                    ) : (
                      <div className="p-3">
                        <QRCodeSVG value={testUpiUri} size={190} level="M" includeMargin={false} />
                        <div className="text-dark small fw-bold mt-2">
                          ₹{TEST_PAYMENT_CONFIG.amount}.00 · {TEST_PAYMENT_CONFIG.upiId}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-center gap-2 mt-2">
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 ${
                        qrMode === 'uploaded' ? 'btn-gold-solid' : 'btn-outline-light'
                      }`}
                      onClick={() => setQrMode('uploaded')}
                    >
                      Your QR Image
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm rounded-pill px-3 ${
                        qrMode === 'autofill' ? 'btn-gold-solid' : 'btn-outline-light'
                      }`}
                      onClick={() => setQrMode('autofill')}
                    >
                      ₹1 Auto-Fill QR
                    </button>
                  </div>

                  <div className="mt-3 p-2 rounded-3 border" style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}>
                    <div className="small text-white-50 mb-1">Personal UPI ID</div>
                    <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap">
                      <code className="text-white">{TEST_PAYMENT_CONFIG.upiId}</code>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-warning rounded-pill px-2 py-0"
                        onClick={handleCopyUpi}
                      >
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <a
                    href={testUpiUri}
                    className="btn btn-outline-warning btn-sm rounded-pill w-100 mt-2"
                    style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
                  >
                    <i className="bi bi-phone me-1"></i> Open UPI App with ₹1.00
                  </a>
                </div>

                {/* Right: UTR Entry + Where to Find UTR Guide */}
                <div className="col-md-7">
                  <div
                    className="p-3 rounded-4 border mb-3"
                    style={{ backgroundColor: 'var(--primary-bg)', borderColor: 'var(--border-color)' }}
                  >
                    <h6 className="font-serif text-gold mb-2">
                      <i className="bi bi-1-circle-fill me-2"></i>Scan &amp; Pay ₹1.00
                    </h6>
                    <p className="small text-white-80 mb-0">
                      Scan the QR code on the left (or tap <strong>Open UPI App with ₹1.00</strong> on mobile) and send{' '}
                      <strong className="text-gold">₹1.00</strong> to{' '}
                      <strong>{TEST_PAYMENT_CONFIG.upiId}</strong>. If using your static QR image, enter{' '}
                      <strong>1</strong> as the amount in your UPI app.
                    </p>
                  </div>

                  <form
                    onSubmit={handleCheckUtr}
                    className="p-3 rounded-4 border mb-3"
                    style={{ backgroundColor: 'var(--surface-bg)', borderColor: 'var(--border-color)' }}
                  >
                    <h6 className="font-serif text-gold mb-2">
                      <i className="bi bi-2-circle-fill me-2"></i>Enter 12-Digit UTR Number
                    </h6>
                    <label className="form-label small text-white-80">
                      Paste or type the 12-digit UTR / UPI Reference ID after paying ₹1:
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      className="form-control form-control-custom mb-2"
                      placeholder="Enter 12-digit UTR (e.g. 634812345678)"
                      value={utr}
                      onChange={(e) => {
                        setUtr(e.target.value.replace(/\D/g, ''));
                        setUtrError('');
                      }}
                      required
                    />
                    {utrError && <div className="small text-danger mb-2">{utrError}</div>}
                    <button type="submit" className="btn btn-buy-book w-100 rounded-pill py-2 fw-bold">
                      Verify ₹1 Test Payment
                    </button>
                  </form>

                  {/* Guide: Where to Find UTR */}
                  <div
                    className="p-3 rounded-4 border"
                    style={{ backgroundColor: 'rgba(212, 175, 55, 0.06)', borderColor: 'var(--border-color)' }}
                  >
                    <h6 className="font-serif text-white small text-uppercase mb-2">
                      <i className="bi bi-info-circle-fill text-gold me-2" style={{ color: 'var(--accent-gold)' }}></i>
                      Where to Find Your 12-Digit UTR Number
                    </h6>
                    <ul className="list-unstyled small text-white-80 mb-0 d-flex flex-column gap-1">
                      <li>
                        <strong>Google Pay (GPay):</strong> Open the ₹1 payment receipt → look under{' '}
                        <em>&ldquo;UPI transaction ID&rdquo;</em> (12 digits).
                      </li>
                      <li>
                        <strong>PhonePe:</strong> Go to <em>History</em> → tap the ₹1 payment → copy{' '}
                        <em>&ldquo;UTR&rdquo;</em> (12 digits).
                      </li>
                      <li>
                        <strong>Paytm:</strong> Open <em>Balance &amp; History</em> → tap the ₹1 payment → copy{' '}
                        <em>&ldquo;UPI Ref No.&rdquo;</em> (12 digits).
                      </li>
                      <li>
                        <strong>Super.money / BHIM / Bank App:</strong> Open <em>Transactions</em> → tap the ₹1 payment → copy{' '}
                        <em>&ldquo;UTR / RRN / Ref No.&rdquo;</em> (12 digits).
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 2: UTR FORMAT VERIFIED — CONFIRM BANK CREDIT */}
            {stage === 'confirm-credit' && (
              <div className="text-center py-3">
                <div className="mb-3">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning text-dark"
                    style={{ width: '64px', height: '64px' }}
                  >
                    <i className="bi bi-shield-check fs-2"></i>
                  </span>
                </div>
                <h4 className="font-serif text-white mb-2">12-Digit UTR Format Validated</h4>
                <p className="small text-white-80 mx-auto mb-3" style={{ maxWidth: '540px' }}>
                  Entered UTR: <strong className="text-gold">{utr}</strong> for <strong>₹1.00</strong> to{' '}
                  <strong>{TEST_PAYMENT_CONFIG.upiId}</strong>.
                </p>

                <div
                  className="p-3 rounded-4 border text-start mx-auto mb-4"
                  style={{
                    maxWidth: '560px',
                    backgroundColor: 'var(--primary-bg)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <div className="small text-warning fw-semibold mb-1">
                    <i className="bi bi-exclamation-triangle-fill me-1"></i>
                    Final Step — Confirm in Your Receiving App
                  </div>
                  <p className="small text-white-50 mb-0">
                    Because this site uses a direct personal UPI QR without a payment gateway backend, the browser cannot
                    read your HDFC (0364) / Super.money account automatically. Check your receiving app for{' '}
                    <strong className="text-white">₹1.00</strong> with UTR <strong className="text-white">{utr}</strong>{' '}
                    and confirm below:
                  </p>
                </div>

                <div className="d-flex flex-wrap justify-content-center gap-3">
                  <button
                    type="button"
                    className="btn btn-success rounded-pill px-4 py-2 fw-bold"
                    onClick={handleMarkSuccess}
                  >
                    <i className="bi bi-check-circle-fill me-2"></i>
                    Yes, ₹1 Received — Payment Successful
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger rounded-pill px-4 py-2 fw-semibold"
                    onClick={handleMarkFailed}
                  >
                    <i className="bi bi-x-circle-fill me-2"></i>
                    Not Received — Payment Failed
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 3A: SUCCESS */}
            {stage === 'success' && (
              <div className="text-center py-4">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success text-white mb-3"
                  style={{ width: '72px', height: '72px' }}
                >
                  <i className="bi bi-check-lg display-5"></i>
                </span>
                <h3 className="font-serif text-success mb-2">Test Payment Successful!</h3>
                <p className="text-white-80 small mb-4">
                  ₹{TEST_PAYMENT_CONFIG.amount}.00 payment to <strong>{TEST_PAYMENT_CONFIG.upiId}</strong> confirmed.
                </p>
                <div
                  className="p-3 rounded-4 border mx-auto mb-4 text-start"
                  style={{
                    maxWidth: '420px',
                    backgroundColor: 'var(--primary-bg)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <div className="small text-white-50">UTR Reference</div>
                  <div className="fw-bold text-gold mb-2" style={{ color: 'var(--accent-gold)' }}>
                    {utr}
                  </div>
                  <div className="small text-white-50">Confirmed At</div>
                  <div className="small text-white">{verifiedAt}</div>
                </div>
                <div className="d-flex justify-content-center gap-2">
                  <button type="button" className="btn btn-gold rounded-pill px-4" onClick={handleReset}>
                    Test Again
                  </button>
                  <button type="button" className="btn btn-gold-solid rounded-pill px-4" onClick={onClose}>
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* STAGE 3B: FAILED */}
            {stage === 'failed' && (
              <div className="text-center py-4">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger text-white mb-3"
                  style={{ width: '72px', height: '72px' }}
                >
                  <i className="bi bi-x-lg display-5"></i>
                </span>
                <h3 className="font-serif text-danger mb-2">Payment Not Confirmed / Failed</h3>
                <p className="text-white-80 small mx-auto mb-4" style={{ maxWidth: '480px' }}>
                  UTR <strong>{utr}</strong> could not be confirmed as credited in{' '}
                  <strong>{TEST_PAYMENT_CONFIG.upiId}</strong>. Check if the payment shows &ldquo;Pending&rdquo; or
                  &ldquo;Failed&rdquo; in the sender&apos;s UPI app and try again.
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button type="button" className="btn btn-buy-book rounded-pill px-4 fw-bold" onClick={handleReset}>
                    Retry ₹1 Test Payment
                  </button>
                  <button type="button" className="btn btn-outline-light rounded-pill px-4" onClick={onClose}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPaymentModal;
