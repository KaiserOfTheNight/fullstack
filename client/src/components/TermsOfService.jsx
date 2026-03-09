import React, { useState } from 'react';

const TermsOfService = () => {
  const [expandedSections, setExpandedSections] = useState({
    general: false,
    accounts: false,
    bookings: false,
    payments: false,
    conduct: false,
    liability: false,
    modifications: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-20 pt-32">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">Conditions Générales d'Utilisation</h1>
      <p className="text-gray-600 mb-12">En vigueur depuis le 5 août 2025</p>

      <div className="mb-12">
        <p className="text-gray-700 mb-6">
          En utilisant DABA-FOOT, vous acceptez ces conditions. Veuillez les lire attentivement.
        </p>
      </div>

      {/* Section 1 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('general')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">1. Champ d'application</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.general ? '−' : '+'}
          </span>
        </button>
        {expandedSections.general && (
          <div className="mt-4 text-gray-700 space-y-4">
            <p>Ces conditions régissent :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>L'accès à la plateforme DABA-FOOT</li>
              <li>La création de compte utilisateur</li>
              <li>Le processus de réservation des terrains</li>
              <li>Les paiements et annulations</li>
            </ul>
            <p>En créant un compte, vous certifiez avoir au moins 18 ans ou l'autorisation parentale.</p>
          </div>
        )}
      </div>

      {/* Section 2 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('bookings')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">2. Réservations</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.bookings ? '−' : '+'}
          </span>
        </button>
        {expandedSections.bookings && (
          <div className="mt-4 text-gray-700 space-y-4">
            <h3 className="font-medium">2.1 Processus</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Les réservations sont confirmées uniquement après paiement</li>
              <li>Vous recevrez une confirmation par email</li>
              <li>Les créneaux sont attribués par ordre de paiement</li>
            </ul>

            <h3 className="font-medium mt-4">2.2 Annulations</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Annulation possible jusqu'à 24h avant pour remboursement complet</li>
              <li>Entre 24h et 2h : remboursement à 50%</li>
              <li>Moins de 2h : pas de remboursement</li>
              <li>En cas de fermeture du stade : remboursement intégral</li>
            </ul>

            <h3 className="font-medium mt-4">2.3 Modifications</h3>
            <p>Les modifications de réservation sont soumises à disponibilité et peuvent entraîner des frais.</p>
          </div>
        )}
      </div>

      {/* Section 3 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('payments')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">3. Paiements</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.payments ? '−' : '+'}
          </span>
        </button>
        {expandedSections.payments && (
          <div className="mt-4 text-gray-700 space-y-4">
            <ul className="list-disc pl-6 space-y-2">
              <li>Tous les prix sont en dirhams marocains (MAD)</li>
              <li>Les taxes sont incluses dans les prix affichés</li>
              <li>Paiement sécurisé par carte bancaire ou portefeuille électronique</li>
              <li>Aucun frais caché - le montant final est affiché avant confirmation</li>
            </ul>
            <p className="font-medium">Facturation :</p>
            <p>Une facture électronique sera envoyée à votre email après chaque réservation.</p>
          </div>
        )}
      </div>

      {/* More sections... */}

      <div className="mt-12 bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Litiges</h3>
        <p className="text-gray-700">
          Tout litige sera soumis aux tribunaux compétents de Casablanca, Maroc.<br />
          Contact légal : <a href="mailto:legal@daba-foot.com" className="text-blue-600">legal@daba-foot.com</a>
        </p>
      </div>
    </div>
  );
};

export default TermsOfService;