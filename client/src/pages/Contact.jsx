import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { axiosInstance } from '../lib/axios';

const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await axiosInstance.post('/contact', formData);
      toast.success('Votre message a ete envoye.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Echec de l envoi du message');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans pt-10">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-green-50 to-white">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-green-900 mb-4">
              Nous <span className="text-green-600">Contacter</span>
            </h1>
            <p className="text-xl text-green-800/80 max-w-2xl mx-auto">
              Nous sommes là pour vous aider et répondre à toutes vos questions
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="lg:w-1/3"
            >
              <div className="bg-green-50 rounded-xl p-8 h-full border-2 border-green-200">
                <h2 className="text-2xl font-bold text-green-900 mb-6">Informations de Contact</h2>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-lg mr-4">
                      <FiMail className="text-green-600 text-xl" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-900 mb-1">Email</h3>
                      <p className="text-green-800/80">contact@footpulse.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-lg mr-4">
                      <FiPhone className="text-green-600 text-xl" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-900 mb-1">Téléphone</h3>
                      <p className="text-green-800/80">+212 600-000000</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <div className="bg-green-100 p-3 rounded-lg mr-4">
                      <FiMapPin className="text-green-600 text-xl" />
                    </div>
                    <div>
                      <h3 className="font-medium text-green-900 mb-1">Bureau</h3>
                      <p className="text-green-800/80">123 Avenue du Football, Casablanca, Maroc</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-10">
                  <h3 className="font-medium text-green-900 mb-4">Suivez-nous</h3>
                  <div className="flex gap-4">
                    <a href="#" className="bg-green-100 hover:bg-green-200 p-3 rounded-lg text-green-600 transition-colors">
                      <FaFacebook className="text-xl" />
                    </a>
                    <a href="#" className="bg-green-100 hover:bg-green-200 p-3 rounded-lg text-green-600 transition-colors">
                      <FaTwitter className="text-xl" />
                    </a>
                    <a href="#" className="bg-green-100 hover:bg-green-200 p-3 rounded-lg text-green-600 transition-colors">
                      <FaInstagram className="text-xl" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
            
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="lg:w-2/3"
            >
              <div className="bg-white border-2 border-green-200 rounded-xl shadow-sm p-8">
                <h2 className="text-2xl font-bold text-green-900 mb-6">Envoyez-nous un Message</h2>
                
                <form className="space-y-6" onSubmit={handleSubmit}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-green-900 font-medium mb-2">Nom</label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                        placeholder="Votre nom"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-green-900 font-medium mb-2">Email</label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                        placeholder="votre@email.com"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="subject" className="block text-green-900 font-medium mb-2">Sujet</label>
                    <input
                      type="text"
                      id="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                      placeholder="De quoi s'agit-il ?"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-green-900 font-medium mb-2">Message</label>
                    <textarea
                      id="message"
                      rows="5"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                      placeholder="Votre message ici..."
                    ></textarea>
                  </div>
                  
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-4 rounded-lg font-medium flex items-center gap-2"
                  >
                    <FiSend className="text-lg" />
                    {isSubmitting ? 'Envoi...' : 'Envoyer le Message'}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-green-50">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="rounded-xl overflow-hidden shadow-lg border-2 border-green-200"
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3323.349646143962!2d-7.6148654!3d33.5964528!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda7d3731f922c01%3A0x5e46c1e1fc83142d!2sCasablanca%2C%20Morocco!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              className="w-full h-[450px]"
            ></iframe>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-green-900 text-white">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Vous avez d'autres Questions ?</h2>
            <p className="text-xl text-green-100 mb-10 leading-relaxed">
              Consultez notre section FAQ ou contactez notre équipe de support pour une assistance immédiate.
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white text-green-600 px-8 py-3 rounded-lg font-medium shadow-lg"
              >
                Centre d'Aide
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="border-2 border-white text-white hover:bg-white/10 px-8 py-3 rounded-lg font-medium"
              >
                Chat en Direct
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
