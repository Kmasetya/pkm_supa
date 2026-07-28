import { Switch, Route } from 'wouter';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './page/Home';
import Products from './page/Products';
import Contact from './page/Contact';
import Login from './page/Login';
import Register from './page/register';
import Cart from './page/Cart';
import Profil from './page/profil';
import Admin from './page/Admin';
import AdminLogin from './page/AdminLogin';
import PiktogramAudio from './page/PiktogramAudio';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/products" component={Products} />
            <Route path="/contact" component={Contact} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/cart" component={Cart} />
            <Route path="/profil" component={Profil} />
            <Route path="/admin" component={Admin} />
            <Route path="/admin-login" component={AdminLogin} />
            <Route path="/piktogram-audio" component={PiktogramAudio} />
          </Switch>
        </main>
        <Footer />
      </div>
    </CartProvider>
  </AuthProvider>
  );
}
