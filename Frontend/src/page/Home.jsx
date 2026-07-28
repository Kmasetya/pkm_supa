import { Link } from 'wouter';
import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
import Home1 from '../assets/Home.png'
import Home2 from '../assets/1.jpg'
import Home3 from '../assets/2.jpg'
import Home4 from '../assets/3.jpg'
import Home5 from '../assets/4.jpg'

export default function Home() {
  const featuredProducts = products.slice(0, 4);
  const categories = [
    { name: 'Top Outer', image: Home3 },
    { name: 'Skirt Outer', image: Home4 },
    { name: 'Tie Outer', image: Home2 },
  ];  

  
  return (
    <div className="min-h-[100dvh] flex flex-col bg-white">
      {/* Hero Section */}
      <section className="relative w-full h-[600px] md:h-[700px] bg-gray-800 flex items-center justify-center overflow-hidden">
        <img 
          src={Home1} 
          alt="SLB Anugerah Karanganyar Hero" 
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        {/* Placeholder image overlay */}
        <div className="absolute inset-0 bg-black/40 z-10" />
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto flex flex-col items-center gap-6">
          <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
            SLB ANUGERAH KARANGANYAR
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl">
            Menyediakan seragam sekolah berkualitas dan nyaman untuk mendukung kegiatan belajar mengajar di SLB Anugerah Karanganyar.
          </p>
          <Link href="/products" className="rounded-xl mt-4 bg-white text-black px-6 py-4 text-sm font-semibold tracking-wider uppercase hover:bg-gray-100 transition-colors shadow-lg">
            Shop Now
          </Link>
        </div>
      </section>

      {/* Shop By Categories */}
      <section className="py-12 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <h2 className="text-xl sm:text-2xl font-bold tracking-[0.2em] text-black mb-4 text-left uppercase">
          Shop By Categories
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {categories.map((category, idx) => (
            <div key={idx} className="relative w-full h-[200px] sm:h-[400px] overflow-hidden group cursor-pointer rounded-lg">
              <img 
                src={category.image} 
                alt={category.name} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
              <div className="absolute bottom-4 sm:bottom-8 left-3 sm:left-5 text-center z-20">
                <div className="bg-[#A5A4AB] text-black py-1.5 sm:py-2 px-3 sm:px-4 rounded shadow-sm inline-block">
                  <span className="text-xs sm:text-sm font-semibold tracking-wider uppercase">
                    {category.name}
                  </span>
                </div>
              </div>
            </div>
          ))}
          
          <Link href="/products" className="text-left border-2 border-black relative rounded-lg overflow-hidden bg-white flex flex-col justify-end text-black group cursor-pointer transition-colors p-4 sm:p-8 pb-4 sm:pb-8 text-center h-[200px] sm:h-[400px] w-full">
            <h3 className="text-lg sm:text-2xl mb-2 sm:mb-4 group-hover:scale-105 transition-transform tracking">Explore <br/>all new items</h3>
            <span className="text-xs sm:text-sm uppercase tracking-wider underline underline-offset-8">Shop All</span>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto w-full border-t border-gray-100 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-center items-center mb-6 sm:mb-8 pt-8 sm:pt-12">
          <h2 className="text-xl sm:text-2xl font-bold tracking-[0.2em] text-black">SHOP</h2>
          <p className="text-sm sm:text-xl text-black-50 text-center px-4">Shop the Latest Styles: Stay ahead of the curve with our newest arrivals</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-8 mb-8">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
