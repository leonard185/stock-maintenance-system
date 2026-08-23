import { Link } from "react-router-dom";
import { Package, Boxes, Truck, BarChart3, ShieldCheck } from "lucide-react";
import "./home.css";

function Home() {
  return (
    <div className="home-page">
      <header className="home-navbar">
        <div className="home-logo">
          <Package size={30} />
          <span>Stock Maintenance System</span>
        </div>

        <nav className="home-nav">
          <Link to="/login" className="home-login">
            Login
          </Link>

          <Link to="/register" className="home-register">
            Create Account
          </Link>
        </nav>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="hero-badge">
              <ShieldCheck size={16} />
              Secure Stock Management
            </span>

            <h1>
              Manage Your Stock
              <br />
              <span>Smarter and Simpler</span>
            </h1>

            <p>
              A centralized stock management system for managing products,
              suppliers, inventory, stock receipts, stock issues and
              transactions.
            </p>

            <div className="hero-buttons">
              <Link to="/login" className="primary-button">
                Sign In
              </Link>

              <Link to="/register" className="secondary-button">
                Create Account
              </Link>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-header">
              <div>
                <span>Inventory Overview</span>
                <h3>Stock Dashboard</h3>
              </div>

              <Boxes size={30} />
            </div>

            <div className="hero-stats">
              <div>
                <Package size={22} />
                <span>Products</span>
                <strong>--</strong>
              </div>

              <div>
                <Boxes size={22} />
                <span>Inventory</span>
                <strong>--</strong>
              </div>

              <div>
                <Truck size={22} />
                <span>Suppliers</span>
                <strong>--</strong>
              </div>

              <div>
                <BarChart3 size={22} />
                <span>Reports</span>
                <strong>--</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="features-section">
          <div className="section-heading">
            <span>FEATURES</span>
            <h2>Everything you need to manage stock</h2>
            <p>
              Keep your products, suppliers and stock movements organized in one
              system.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <Package size={28} />
              <h3>Product Management</h3>
              <p>
                Manage product information, quantities, categories and reorder
                levels.
              </p>
            </div>

            <div className="feature-card">
              <Truck size={28} />
              <h3>Supplier Management</h3>
              <p>
                Maintain supplier information and connect suppliers with stock
                receipts.
              </p>
            </div>

            <div className="feature-card">
              <Boxes size={28} />
              <h3>Inventory Control</h3>
              <p>
                Monitor current stock levels and identify products requiring
                attention.
              </p>
            </div>

            <div className="feature-card">
              <BarChart3 size={28} />
              <h3>Reports & Transactions</h3>
              <p>
                Track stock movements and review transaction information for
                better decision-making.
              </p>
            </div>
          </div>
        </section>

        <section className="home-cta">
          <h2>Ready to manage your inventory?</h2>
          <p>
            Sign in to access the Stock Maintenance System or create an account
            to get started.
          </p>

          <Link to="/login" className="primary-button">
            Get Started
          </Link>
        </section>
      </main>

      <footer className="home-footer">
        <span>Stock Maintenance System</span>
        <span>© 2026</span>
      </footer>
    </div>
  );
}

export default Home;
