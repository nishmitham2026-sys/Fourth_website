import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/cartContextInstance';
import Swal from 'sweetalert2';

const Navbar = () => {
  const { user, isAuthenticated, logoutUser } = useAuth();
  const { cartTotals, orders, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    Swal.fire({
      title: 'Logout',
      text: 'Are you sure you want to log out?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Logout',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'swal2-popup-custom',
        title: 'swal2-title-custom',
        confirmButton: 'swal2-confirm-custom btn btn-gold-solid px-4',
        cancelButton: 'btn btn-secondary rounded-pill px-4 ms-2'
      },
      buttonsStyling: false
    }).then((result) => {
      if (result.isConfirmed) {
        logoutUser();
        Swal.fire({
          title: 'Logged Out',
          text: 'You have been successfully logged out.',
          icon: 'success',
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            popup: 'swal2-popup-custom',
            title: 'swal2-title-custom'
          }
        });
        navigate('/');
      }
    });
  };

  return (
    <nav className="navbar navbar-expand-xl navbar-dark fixed-top navbar-glass py-3">
      <div className="container-fluid px-3 px-xl-4" style={{ maxWidth: '1480px' }}>
        <Link className="navbar-brand d-flex align-items-center me-2 flex-shrink-0" to="/">
          <span className="brand-title fw-bold text-uppercase" style={{ fontSize: '1.05rem', letterSpacing: '1px', whiteSpace: 'nowrap' }}>
            Purandara Dasa
          </span>
        </Link>

        {/* Mobile / Tablet Quick Cart + Toggler */}
        <div className="d-flex align-items-center gap-2 d-xl-none">
          <Link
            to="/orders"
            className="btn btn-outline-warning btn-sm rounded-pill px-2 py-1 d-flex align-items-center gap-1"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-white)' }}
            title="My Orders"
          >
            <i className="bi bi-box-seam"></i>
            {orders.length > 0 && (
              <span className="badge rounded-pill bg-secondary">{orders.length}</span>
            )}
          </Link>
          <button
            type="button"
            className="btn btn-outline-warning btn-sm rounded-pill px-2 py-1 d-flex align-items-center gap-1"
            style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping cart"
          >
            <i className="bi bi-cart3"></i>
            {cartTotals.itemCount > 0 && (
              <span
                className="badge rounded-pill"
                style={{ backgroundColor: 'var(--accent-gold)', color: '#14051e' }}
              >
                {cartTotals.itemCount}
              </span>
            )}
          </button>
          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
        </div>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav mx-auto align-items-center">
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/history">
                Life History
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/musics">
                Compositions
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/books">
                Books
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/articles">
                Articles
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/gallary">
                Gallery
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/video">
                Audios/Videos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/recordings">
                Recordings
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link nav-link-custom" to="/contact">
                Contact
              </NavLink>
            </li>

            {/* Role based links */}
            {isAuthenticated && user && (
              <>
                {user.role === 'admin' && (
                  <li className="nav-item">
                    <NavLink className="nav-link nav-link-custom active-admin" to="/admin-dashboard">
                      Admin Panel
                    </NavLink>
                  </li>
                )}
                {user.role === 'proofreader' && (
                  <li className="nav-item">
                    <NavLink className="nav-link nav-link-custom" to="/proofreader-details">
                      Proofreader Details
                    </NavLink>
                  </li>
                )}
                {(user.role === 'editor' || user.role === 'proofreader') && (
                  <li className="nav-item">
                    <NavLink className="nav-link nav-link-custom" to="/edited">
                      Edited Songs
                    </NavLink>
                  </li>
                )}
              </>
            )}
          </ul>

          <div className="d-flex align-items-center justify-content-center gap-2 mt-3 mt-xl-0 flex-shrink-0 pe-1">
            <Link
              to="/orders"
              className="btn btn-outline-warning btn-sm rounded-pill px-2 px-xxl-3 py-1 position-relative d-flex align-items-center gap-1 text-nowrap"
              style={{ borderColor: 'var(--border-color)', color: 'var(--text-white)' }}
              title="My Orders"
            >
              <i className="bi bi-box-seam"></i>
              <span>Orders</span>
              {orders.length > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-secondary"
                  style={{ fontSize: '0.65rem' }}
                >
                  {orders.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="btn btn-outline-warning btn-sm rounded-pill px-2 px-xxl-3 py-1 position-relative d-flex align-items-center gap-1 text-nowrap"
              style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
            >
              <i className="bi bi-cart3"></i>
              <span className="fw-semibold">Cart</span>
              {cartTotals.itemCount > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                  style={{ backgroundColor: 'var(--accent-gold)', color: '#14051e', fontSize: '0.65rem' }}
                >
                  {cartTotals.itemCount}
                </span>
              )}
            </button>

            {isAuthenticated && user ? (
              <div className="d-flex align-items-center gap-2 ms-1">
                <span className="text-white-50 small d-none d-xxl-inline text-nowrap">
                  Welcome, <strong className="text-gold" style={{ color: 'var(--accent-gold)' }}>{user.username}</strong>
                </span>
                <button className="btn btn-gold btn-sm rounded-pill text-nowrap" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <Link className="btn btn-gold btn-sm rounded-pill text-nowrap ms-1" to="/login">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
