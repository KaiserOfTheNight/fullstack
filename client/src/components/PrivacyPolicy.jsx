import React, { useState } from 'react';

const PrivacyPolicy = () => {
  const [expandedSections, setExpandedSections] = useState({
    dataCollection: false,
    dataUse: false,
    dataSharing: false,
    security: false,
    rights: false,
    cookies: false,
    changes: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-20 pt-32"> {/* pt-32 for navbar space */}
      <h1 className="text-4xl font-bold text-gray-900 mb-6">Politique de Confidentialité</h1>
      <p className="text-gray-600 mb-12">Dernière mise à jour : 5 août 2025</p>

      <div className="mb-12">
        <p className="text-gray-700 mb-6">
          Bienvenue sur DABA-FOOT. Cette politique explique comment nous collectons, utilisons et protégeons vos informations lorsque vous utilisez notre service de réservation de terrains de football.
        </p>
      </div>

      {/* Section 1 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('dataCollection')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">1. Informations que nous collectons</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.dataCollection ? '−' : '+'}
          </span>
        </button>
        {expandedSections.dataCollection && (
          <div className="mt-4 text-gray-700 space-y-4">
            <p>Nous collectons plusieurs types d'informations :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Informations personnelles</strong> : Nom complet, adresse e-mail, numéro de téléphone lors de la création de compte ou réservation.</li>
              <li><strong>Informations de paiement</strong> : Détails de carte bancaire (traités sécurisé par nos processeurs de paiement).</li>
              <li><strong>Données de réservation</strong> : Dates, heures, terrains sélectionnés, durée.</li>
              <li><strong>Données techniques</strong> : Adresse IP, type de navigateur, pages visitées (via cookies).</li>
            </ul>
            <p>Nous ne collectons pas de données sensibles (race, religion, orientation politique).</p>
          </div>
        )}
      </div>

      {/* Section 2 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('dataUse')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">2. Utilisation des données</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.dataUse ? '−' : '+'}
          </span>
        </button>
        {expandedSections.dataUse && (
          <div className="mt-4 text-gray-700 space-y-4">
            <p>Vos données sont utilisées pour :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Fournir et gérer votre compte utilisateur</li>
              <li>Traiter les réservations et paiements</li>
              <li>Communiquer les confirmations et modifications</li>
              <li>Améliorer notre plateforme et services</li>
              <li>Prévenir la fraude et assurer la sécurité</li>
              <li>Se conformer aux obligations légales</li>
            </ul>
            <p>Nous ne faisons pas de profilage automatisé ni de prise de décision algorithmique.</p>
          </div>
        )}
      </div>

      {/* Section 3 */}
      <div className="border-b border-gray-200 py-6">
        <button 
          onClick={() => toggleSection('dataSharing')}
          className="flex justify-between items-center w-full text-left"
        >
          <h2 className="text-2xl font-medium text-gray-900">3. Partage des données</h2>
          <span className="text-gray-500 text-2xl">
            {expandedSections.dataSharing ? '−' : '+'}
          </span>
        </button>
        {expandedSections.dataSharing && (
          <div className="mt-4 text-gray-700 space-y-4">
            <p>Nous pouvons partager vos données avec :</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Partenaires stades</strong> : Pour honorer vos réservations (nom, heure, durée)</li>
              <li><strong>Processeurs de paiement</strong> : Stripe ou autres fournisseurs certifiés PCI DSS</li>
              <li><strong>Autorités légales</strong> : Si requis par la loi marocaine</li>
            </ul>
            <p>Nous exigeons des tiers qu'ils respectent la confidentialité et la sécurité des données.</p>
            <p>Transferts internationaux : Vos données sont stockées au Maroc (aucun transfert hors Maroc prévu).</p>
          </div>
        )}
      </div>

      {/* More sections... */}

      <div className="mt-12 bg-gray-50 p-6 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Contact</h3>
        <p className="text-gray-700">
          Pour exercer vos droits ou poser des questions :<br />
          Email : <a href="mailto:privacy@daba-foot.com" className="text-blue-600">privacy@daba-foot.com</a><br />
          Adresse : Rue des Stades, Casablanca, Maroc
        </p>
      </div>
    </div>
  );
};

export default PrivacyPolicy;