import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Protected from './components/Protected'
import { EmptyState } from './components/State'
import AuthForm from './pages/AuthForm'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import Product from './pages/Product'
import Shop from './pages/Shop'

export default function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <Header />
      <main id="main" className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/login" element={<AuthForm mode="login" />} />
          <Route path="/register" element={<AuthForm mode="register" />} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="*" element={<EmptyState title="Page not found" action={{ label: 'Back to shop', to: '/' }} />} />
        </Routes>
      </main>
    </>
  )
}
