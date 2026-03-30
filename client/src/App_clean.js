export default function App() {
  const user = (() => {
    try { return JSON.parse(localStorage.getItem('lumiere_user')); } catch { return null; }
  })();

  const handleLogout = () => {
    localStorage.removeItem('lumiere_user');
    window.location.href = '/';
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Storefront />} />
        <Route path="/admin" element={<AdminLayout user={user} onLogout={handleLogout} />}>
          <Route index element={
            <div className="admin-dashboard-intro">
              <div className="admin-view-header">
                <h3>Overview</h3>
              </div>
              <div className="dashboard-stats">
                <div className="stat-card">
                  <span className="label">Total Products</span>
                  <span className="value">24</span>
                </div>
                <div className="stat-card">
                  <span className="label">Categories</span>
                  <span className="value">6</span>
                </div>
                <div className="stat-card">
                  <span className="label">Orders Today</span>
                  <span className="value">12</span>
                </div>
                <div className="stat-card">
                  <span className="label">Revenue</span>
                  <span className="value">₹45k</span>
                </div>
              </div>
              <div className="admin-card">
                <h4 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.6rem', marginTop: 0 }}>Welcome to Lumière Admin</h4>
                <p style={{ color: '#666', lineHeight: 1.6 }}>
                  This is your control center. Use the sidebar to navigate to Products to add new fragrances to your collection, or Categories to manage fragrance families. 
                </p>
                <p style={{ color: '#666', lineHeight: 1.6 }}>
                  Changes made here will instantly reflect on the main storefront.
                </p>
              </div>
            </div>
          } />
          <Route path="categories" element={<AdminCategories user={user} />} />
          <Route path="products" element={<AdminProducts user={user} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

