import Navbar from './Navbar';
import Footer from './Footer';

const MainLayout = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-grow w-full" id="main-content" role="main">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
