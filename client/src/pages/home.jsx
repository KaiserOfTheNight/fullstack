import { useState, useEffect } from 'react';
import { 
  FiArrowRight, 
  FiZap, 
  FiMapPin, 
  FiUsers, 
  FiStar, 
  FiDollarSign,
  FiClock
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const FootPulseLanding = () => {
  const [featuredStadiums, setFeaturedStadiums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedStadiums = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/stadium?limit=3');
        if (!response.ok) throw new Error('Réponse réseau non valide');
        const data = await response.json();
        setFeaturedStadiums(data);
      } catch (error) {
        console.error('Erreur lors de la récupération des stades:', error);
        setFeaturedStadiums([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedStadiums();
  }, []);

  return (
    <div className="min-h-screen overflow-hidden relative font-sans">
      {/* Section Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 z-20 overflow-hidden">
        {/* Photo background */}
        <div className="absolute inset-0 z-0">
          <img 
            src='me.jpg' 
            className='w-full h-full object-cover transition-opacity duration-500'
            style={{ filter: 'brightness(0.7) contrast(1.1) saturate(1.2)' }}
            alt="Football field background"
          />
          <div className="absolute inset-0 bg-green-900/40 z-10"></div>
        </div>

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto text-center relative z-20 text-white">
          <div className="mb-8 opacity-0 animate-fadeIn">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black leading-none mb-6">
              <span className="text-yellow-400 drop-shadow-lg whitespace-nowrap">
                DABA-FOOT
              </span>
            </h1>
            <div className="h-1 w-32 bg-yellow-400 mx-auto rounded-full shadow-lg shadow-yellow-400/50"></div>
          </div>

          <p className="text-xl md:text-2xl text-white/90 mb-12 font-light tracking-wide drop-shadow-md opacity-0 animate-fadeIn animation-delay-200">
            Réservez. Jouez. Dominez.
          </p>

          <div className="opacity-0 animate-fadeIn animation-delay-400">
            <button className="bg-green-500 hover:bg-green-600 text-white px-10 py-4 rounded-full font-bold text-lg shadow-xl shadow-green-500/30 flex items-center gap-3 mx-auto group relative overflow-hidden transition-all duration-300 hover:scale-105">
              <Link to={"/stadiums"} className="relative z-10 tracking-wider">Réserver</Link>
              <FiArrowRight className="relative z-10 text-xl group-hover:translate-x-1 transition-transform duration-200" />
              <div className="absolute inset-0 bg-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 z-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 opacity-0 animate-fadeIn">
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-green-500">
              FONCTIONNALITÉS
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto tracking-wide">Découvrez une nouvelle façon de réserver des terrains de football</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: <FiZap className="text-3xl" />,
                title: "Réservation Instantanée",
                desc: "Réservez votre terrain en quelques secondes avec notre système ultra-rapide",
                color: "bg-green-500"
              },
              {
                icon: <FiMapPin className="text-3xl" />,
                title: "Terrains Premium",
                desc: "Jouez sur les meilleurs terrains entretenus de votre ville",
                color: "bg-green-500"
              },
              {
                icon: <FiUsers className="text-3xl" />,
                title: "Communauté",
                desc: "Trouvez des joueurs, rejoignez des équipes et ne jouez plus jamais seul",
                color: "bg-green-500"
              }
            ].map((item, index) => (
              <div 
                key={index}
                className="group relative opacity-0 animate-fadeIn"
                style={{ animationDelay: `${index * 100 + 200}ms` }}
              >
                <div className="bg-white border border-gray-200/80 hover:border-green-300/60 p-8 rounded-xl transition-all duration-300 relative overflow-hidden shadow-sm hover:shadow-lg group-hover:-translate-y-2">
                  <div className="absolute inset-0 bg-green-500 opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
                  
                  <div className={`w-16 h-16 ${item.color} rounded-xl flex items-center justify-center mb-6 mx-auto shadow-lg`}>
                    <div className="text-white">{item.icon}</div>
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-800 mb-3 tracking-tight">{item.title}</h3>
                  <p className="text-gray-600 text-base tracking-wide">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gradient transition element */}
      <div className="relative h-32 w-full overflow-hidden z-10 bg-white"></div>

      {/* Premium Stadiums Section */}
      <section className="relative py-24 z-20 bg-green-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16 opacity-0 animate-fadeIn">
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-green-500">
              STADES PREMIUM
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto tracking-wide">Les terrains les mieux notés de notre réseau</p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
            </div>
          ) : featuredStadiums.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {featuredStadiums.map((stadium, index) => (
                <div
                  key={stadium._id}
                  className="group relative opacity-0 animate-fadeIn"
                  style={{ animationDelay: `${index * 100 + 200}ms` }}
                >
                  {/* Card container */}
                  <div className="relative h-96 rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                    {/* Background image with blur */}
                    <div className="absolute inset-0 z-0">
                      {stadium.image ? (
                        <>
                          <img 
                            src={stadium.image} 
                            alt={stadium.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            style={{ filter: 'brightness(0.7) blur(2px)' }}
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                        </>
                      ) : (
                        <div className="w-full h-full bg-green-100 flex items-center justify-center">
                          <FiStar className="text-5xl text-green-400/30" />
                        </div>
                      )}
                    </div>

                    {/* Overlay content */}
                    <div className="relative z-10 h-full flex flex-col justify-between p-6">
                      {/* Top section - Name & Location */}
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-2xl font-bold text-white drop-shadow-md">
                            {stadium.name}
                          </h3>
                        </div>
                        
                        <div className="flex items-center text-white/90 mb-3">
                          <FiMapPin className="mr-2 text-green-300" />
                          <span className="text-sm">{stadium.city}</span>
                        </div>
                      </div>

                      {/* Middle section - Address */}
                      {stadium.address && (
                        <div className="mb-4">
                          <p className="text-white/80 text-sm tracking-wide line-clamp-2 backdrop-blur-sm bg-black/20 p-2 rounded-lg">
                            {stadium.address}
                          </p>
                        </div>
                      )}

                      {/* Bottom section - Price & CTA */}
                      <div className="mt-auto">
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col space-y-2">
                            <div className="flex items-center text-white font-medium">
                              <FiDollarSign className="mr-1 text-green-300" />
                              <span className="text-lg">
                                {stadium.pricePerHour ? `${stadium.pricePerHour} DH/h` : 'Contact'}
                              </span>
                            </div>
                            <div className="flex items-center text-white/80 text-sm">
                              <FiClock className="mr-1 text-green-300" />
                              <span>8H - 23H</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hover indicator */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 mb-4 tracking-wide">Aucun stade disponible pour le moment</div>
              <button className="text-green-500 hover:text-green-600 transition-colors tracking-wide">
                Revenez plus tard
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Gradient transition element */}
      <div className="relative h-32 w-full overflow-hidden z-10 bg-green-50"></div>

      {/* Final CTA Section */}
      <section className="relative py-32 z-20 bg-green-50">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-4xl mx-auto opacity-0 animate-fadeIn">
            <h2 className="text-5xl md:text-6xl font-black mb-8 text-green-500">
              PRÊT À JOUER ?
            </h2>
            <p className="text-gray-600 text-xl mb-12 tracking-wide">Rejoignez des milliers de joueurs profitant d'expériences de football sans tracas</p>
            
            <button className="bg-green-500 hover:bg-green-600 text-white px-12 py-6 rounded-full font-bold text-xl shadow-2xl shadow-green-500/30 relative overflow-hidden group tracking-wider transition-all duration-300 hover:scale-105">
              <Link to={"/stadiums"}><span className="relative z-10">JOUER MAINTENANT</span></Link>
              <div className="absolute inset-0 bg-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"/>
            </button>
          </div>
        </div>
      </section>

      {/* Add these styles for simple animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.8s forwards;
        }
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        .animation-delay-400 {
          animation-delay: 400ms;
        }
      `}</style>
    </div>
  );
};

export default FootPulseLanding;