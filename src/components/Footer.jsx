import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <ShoppingBag size={24} />
            <span>MarketHub</span>
          </Link>
          <p className="footer-tagline">
            Your trusted marketplace for buying and selling.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Marketplace</h4>
            <Link to="/">Browse Products</Link>
            <Link to="/create">Sell Something</Link>
          </div>
          <div className="footer-col">
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} MarketHub. Built with <Heart size={12} className="heart-icon" /> and React.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
