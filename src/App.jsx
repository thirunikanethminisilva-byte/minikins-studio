import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import AdminLayout from './pages/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import ProductList from './pages/admin/ProductList';
import ProductEditor from './pages/admin/ProductEditor';
import CategoriesAdmin from './pages/admin/CategoriesAdmin';
import GalleryList from './pages/admin/GalleryList';
import GalleryEditor from './pages/admin/GalleryEditor';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Site */}
        <Route path="/" element={<Home />} />

        {/* Admin Section */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="login" element={<AdminLogin />} />

          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<ProductEditor />} />
          <Route path="products/:id" element={<ProductEditor />} />

          <Route path="categories" element={<CategoriesAdmin />} />

          <Route path="galleries" element={<GalleryList />} />
          <Route path="galleries/new" element={<GalleryEditor />} />
          <Route path="galleries/:id" element={<GalleryEditor />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
