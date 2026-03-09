import { motion } from 'framer-motion';
import { FiUsers, FiAward, FiMapPin, FiCalendar, FiStar, FiClock } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-white font-sans pt-10 overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white">
        <div className="absolute inset-0 overflow-hidden">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 opacity-10 [background-image:linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          
          {/* Floating green circles */}
          {Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-green-100"
              style={{
                width: `${Math.random() * 300 + 100}px`,
                height: `${Math.random() * 300 + 100}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: 0.3
              }}
              animate={{
                x: [0, Math.random() * 200 - 100],
                y: [0, Math.random() * 200 - 100],
              }}
              transition={{
                duration: Math.random() * 30 + 30,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: "easeInOut"
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-green-900 mb-6">
              Révolutionner l'<span className="text-green-600">Expérience Football</span>
            </h1>
            <p className="text-xl text-green-800/80 max-w-3xl mx-auto mb-10 leading-relaxed">
              Nous redéfinissons la réservation de terrains grâce à la technologie, la qualité et la communauté.
            </p>
            <div className="flex justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 rounded-lg font-medium shadow-lg"
              >
                <Link to="/stadiums">Explorer les Stades</Link>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="border-2 border-green-600 text-green-600 hover:bg-green-50 px-8 py-3 rounded-lg font-medium"
              >
                <Link to="/contact">Nous Contacter</Link>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-28 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="lg:w-1/2"
            >
              <div className="relative">
                <div className="absolute -inset-6 bg-green-100 rounded-2xl -z-10"></div>
                <img 
                  src="./team.jpg" 
                  alt="Notre équipe"
                  className="rounded-xl shadow-2xl w-full h-auto"
                />
                <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-xl shadow-lg border-2 border-green-200">
                  <div className="flex items-center">
                    <div className="bg-green-600 text-white p-3 rounded-lg mr-3">
                      <FiUsers className="text-2xl" />
                    </div>
                    <div>
                      <p className="text-sm text-green-800/80">Fondé en</p>
                      <p className="font-bold text-green-900">2023</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="lg:w-1/2"
            >
              <h2 className="text-4xl font-bold text-green-900 mb-6">
                Notre <span className="text-green-600">Histoire</span>
              </h2>
              <div className="space-y-6 text-green-800/90 leading-relaxed">
                <p>
                  Ce qui a commencé comme une frustration partagée parmi les amateurs de football s'est transformé en la plateforme de réservation de terrains la plus innovante du Maroc. Nos fondateurs, joueurs passionnés eux-mêmes, ont reconnu le besoin d'une solution fluide pour connecter les joueurs avec des installations de qualité.
                </p>
                <p>
                  Partant de seulement trois terrains locaux à Casablanca, nous sommes devenus un réseau national desservant des milliers de joueurs chaque semaine. Notre engagement envers la qualité et l'expérience utilisateur a été la force motrice de notre expansion rapide.
                </p>
                <p>
                  Aujourd'hui, nous sommes fiers de nous associer avec les meilleures installations de football du pays, offrant aux joueurs une expérience de réservation inégalée.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-green-900 text-white">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl font-bold mb-4">En Chiffres</h2>
            <p className="text-green-200 max-w-2xl mx-auto">
              Notre impact sur la communauté du football en chiffres
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {[
              { icon: <FiUsers className="text-3xl" />, number: "50k+", label: "Joueurs Actifs", sublabel: "et en croissance quotidienne" },
              { icon: <FiMapPin className="text-3xl" />, number: "200+", label: "Terrains Premium", sublabel: "réseau national" },
              { icon: <FiStar className="text-3xl" />, number: "4.9", label: "Note Moyenne", sublabel: "de notre communauté" },
              { icon: <FiClock className="text-3xl" />, number: "24/7", label: "Disponibilité", sublabel: "réservation fluide" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white/10 backdrop-blur-sm p-8 rounded-xl border-2 border-green-200 hover:border-white/20 transition-all"
              >
                <div className="w-16 h-16 bg-white/20 rounded-lg flex items-center justify-center mb-6 mx-auto">
                  <div className="text-white">{stat.icon}</div>
                </div>
                <h3 className="text-5xl font-bold text-white mb-2">{stat.number}</h3>
                <p className="text-lg font-medium text-white mb-1">{stat.label}</p>
                <p className="text-green-200 text-sm">{stat.sublabel}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-28 bg-white">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl font-bold text-green-900 mb-4">Nos Valeurs Fondamentales</h2>
            <p className="text-green-800/80 max-w-2xl mx-auto">
              Les principes qui guident tout ce que nous faisons
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-10 max-w-5xl mx-auto">
            {[
              {
                title: "Qualité d'Abord",
                description: "Nous examinons rigoureusement chaque terrain de notre réseau pour garantir des surfaces de jeu et des installations premium.",
                icon: <FiAward className="text-3xl text-green-600" />
              },
              {
                title: "Focus Communauté",
                description: "Créer des connexions entre les joueurs est au cœur de notre plateforme.",
                icon: <FiUsers className="text-3xl text-green-600" />
              },
              {
                title: "Innovation Continue",
                description: "Améliorer continuellement notre technologie pour offrir la meilleure expérience utilisateur.",
                icon: <FiCalendar className="text-3xl text-green-600" />
              }
            ].map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="h-full bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all border-2 border-green-100 group-hover:border-green-200">
                  <div className="w-16 h-16 bg-green-50 rounded-lg flex items-center justify-center mb-6">
                    {value.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-green-900 mb-3">{value.title}</h3>
                  <p className="text-green-800/80 leading-relaxed">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-green-600 to-green-800">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-4xl font-bold text-white mb-6">Prêt à Vivre le Football Différemment ?</h2>
            <p className="text-xl text-green-100 mb-10 leading-relaxed">
              Rejoignez des milliers de joueurs qui profitent de réservations fluides sur les plus beaux terrains de football du Maroc.
            </p>
            
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-10 py-4 rounded-lg font-semibold shadow-lg text-lg"
            >
              <Link to="/stadiums">Trouvez Votre Terrain Parfait</Link>
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;