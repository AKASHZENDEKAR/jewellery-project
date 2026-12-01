import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>AURELIA JEWELLERY</h3>
          <p>
            Crafting heirloom gold, sterling silver, and certified diamond ornaments
            designed for life&apos;s timeless celebrations.
          </p>
        </div>

        <div>
          <h4>Collections</h4>
          <ul>
            <li><Link to="/products?metal=Gold">Gold Ornaments</Link></li>
            <li><Link to="/products?metal=Silver">Silver Ornaments</Link></li>
            <li><Link to="/products?metal=Diamond">Diamond Jewellery</Link></li>
            <li><Link to="/products">All Collections</Link></li>
          </ul>
        </div>

        <div>
          <h4>Customer Care</h4>
          <ul>
            <li><Link to="/wishlist">Wishlist</Link></li>
            <li><Link to="/cart">Shopping Cart</Link></li>
            <li><Link to="/orders">My Orders</Link></li>
            <li><Link to="/login">Customer Account</Link></li>
          </ul>
        </div>

        <div>
          <h4>Atelier Promise</h4>
          <ul>
            <li>BIS 22K Hallmarked Gold</li>
            <li>925 Certified Sterling Silver</li>
            <li>Ethically Sourced Diamonds</li>
            <li>Insured Pan-India Delivery</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>&copy; {new Date().getFullYear()} Aurelia Jewellery. All rights reserved.</span>
        <span>Crafted with care in Cream &amp; Gold</span>
      </div>
    </footer>
  );
}

export default Footer;
