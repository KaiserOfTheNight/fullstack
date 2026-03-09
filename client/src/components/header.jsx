import { useContext, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import { Menu, X, User, LogOut, Info, Mail, ChevronRight, Home, User2, MapPin } from "lucide-react";

export default function Header() {
  const { user, setUser } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Vérifier si la route actuelle est la page d'accueil ou des stades
  const isBlurPage = location.pathname === "/" || location.pathname === "/stadiums";

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    document.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
      setUser(null);
      toast.success("Déconnexion réussie");
    } catch (error) {
      console.error("Échec de la déconnexion", error);
      toast.error("Erreur lors de la déconnexion. Veuillez réessayer");
    }
  };

  return (
    <>
      {/* Barre de navigation principale */}
      <nav className={`w-full fixed z-[1000] transition-all duration-300 ${
        scrolled 
          ? 'bg-white/90 backdrop-blur-md border-b border-yellow-100 shadow-sm' 
          : isBlurPage 
            ? 'bg-transparent'     /* backdrop-blur-md */
            : 'bg-white'
      }`}>
        <div className="container mx-auto px-6 py-3 flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img 
              src="/logo.png"
              alt="Logo DABA-FOOT"
              className={`h-10 w-auto transition-all duration-300 ${
                scrolled || !isBlurPage ? '' : 'brightness-0 invert'
              }`}
            />
          </Link>

          {/* Navigation desktop */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`${
                scrolled || !isBlurPage 
                  ? 'text-gray-600 hover:text-green-600' 
                  : 'text-white hover:text-yellow-300'
              } font-medium transition duration-200 flex items-center gap-1.5 text-sm`}
            >
              <Home className="h-4 w-4" />
              Accueil
            </Link>
            <Link
              to="/stadiums"
              className={`${
                scrolled || !isBlurPage 
                  ? 'text-gray-600 hover:text-green-600' 
                  : 'text-white hover:text-yellow-300'
              } font-medium transition duration-200 flex items-center gap-1.5 text-sm`}
            >
              <MapPin className="h-4 w-4" />
              Stades
            </Link>
            <Link
              to="/contact"
              className={`${
                scrolled || !isBlurPage 
                  ? 'text-gray-600 hover:text-green-600' 
                  : 'text-white hover:text-yellow-300'
              } font-medium transition duration-200 flex items-center gap-1.5 text-sm`}
            >
              <Mail className="h-4 w-4" />
              Contact
            </Link>
            <Link
              to="/about"
              className={`${
                scrolled || !isBlurPage 
                  ? 'text-gray-600 hover:text-green-600' 
                  : 'text-white hover:text-yellow-300'
              } font-medium transition duration-200 flex items-center gap-1.5 text-sm`}
            >
              <Info className="h-4 w-4" />
              À propos
            </Link>
            {!user ? (
              <div className="flex items-center gap-4 ml-4">
                <Link
                  to="/login"
                  className={`${
                    scrolled || !isBlurPage 
                      ? 'text-gray-600 hover:text-green-600' 
                      : 'text-white hover:text-yellow-300'
                  } font-medium transition duration-200 text-sm`}
                >
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className={`${
                    scrolled || !isBlurPage 
                      ? 'bg-yellow-500 hover:from-green-500 hover:to-yellow-400' 
                      : 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'
                  } transition duration-200 text-white rounded-lg px-4 py-1.5 font-medium text-sm shadow-sm border ${
                    scrolled || !isBlurPage ? 'border-transparent' : 'border-white/20'
                  }`}
                >
                  Inscription
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-4 ml-4">
                <Link 
                  to="/profile" 
                  className={`${
                    scrolled || !isBlurPage 
                      ? 'text-gray-600 hover:text-green-600' 
                      : 'text-white hover:text-yellow-300'
                  } flex items-center gap-1.5 font-medium transition duration-200 text-sm`}
                >
                  <User2 className="h-4 w-4" />
                  Profil
                </Link>
                <button
                  onClick={handleLogout}
                  className={`${
                    scrolled || !isBlurPage 
                      ? 'text-gray-600 hover:text-green-600' 
                      : 'text-white hover:text-yellow-300'
                  } flex items-center font-medium transition duration-200 gap-1.5 text-sm`}
                >
                  <LogOut className="h-4 w-4" />
                  Déconnexion
                </button>
              </div>
            )}
          </div>

          {/* Bouton menu mobile */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className={`${
                scrolled || !isBlurPage 
                  ? 'text-gray-600 hover:text-green-600' 
                  : 'text-white hover:text-yellow-300'
              } transition-colors p-1`}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Menu mobile */}
      {mobileMenuOpen && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black opacity-50 z-[1001] md:hidden"
          />
          
          {/* Sidebar */}
          <div className="fixed top-0 right-0 h-full w-72 bg-white z-[1002] shadow-xl md:hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <img 
                src="/logo.png"
                alt="Logo DABA-FOOT"
                className="h-12 w-auto"
              />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-gray-500 hover:text-green-600 p-1"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-4">
              <div className="flex flex-col space-y-2">
                <Link
                  to="/"
                  className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <Home className="h-5 w-5 text-green-500" />
                    <span>Accueil</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>
                
                <Link
                  to="/stadiums"
                  className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-green-500" />
                    <span>Stades</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>
                
                <Link
                  to="/about"
                  className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <Info className="h-5 w-5 text-green-500" />
                    <span>À propos</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>
                
                <Link
                  to="/contact"
                  className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-green-500" />
                    <span>Contact</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>
              </div>

              <div className="mt-8">
                {!user ? (
                  <>
                    <Link
                      to="/login"
                      className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors mb-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-green-500" />
                        <span>Connexion</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </Link>
                    
                    <Link
                      to="/register"
                      className="block w-full bg-gradient-to-r from-green-600 to-yellow-500 hover:from-green-500 hover:to-yellow-400 text-white font-medium rounded-lg px-4 py-3 text-center shadow-sm mt-4"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Inscription
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      className="flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors mb-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <div className="flex items-center gap-3">
                        <User2 className="h-5 w-5 text-green-500" />
                        <span>Profil</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </Link>
                    
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-green-50 text-gray-700 font-medium transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <LogOut className="h-5 w-5 text-green-500" />
                        <span>Déconnexion</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Pied de page dans le menu mobile */}
            <div className="p-4 border-t border-gray-100 text-center text-xs text-gray-500">
              © {new Date().getFullYear()} DABA-FOOT. Tous droits réservés.
            </div>
          </div>
        </>
      )}
    </>
  );
}