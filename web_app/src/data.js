const STATUTS = { en_attente: 'En attente', en_cours: 'En cours', traite: 'Traité', rejete: 'Rejeté' };
const PAGES = {
    'Tableau de bord': null,
    Signalements: null,
    Interventions: ['interventions', [['signalement_id', 'Signalement', 'ref', 'signalements'], ['equipe', 'Équipe', 'text'], ['date_prevue', 'Prévue le', 'datetime-local'], ['date_fin', 'Terminée le', 'datetime-local'], ['commentaire', 'Commentaire', 'text']]],
    'Points de collecte': ['points', [['nom', 'Nom', 'text'], ['adresse', 'Adresse', 'text'], ['latitude', 'Latitude', 'number'], ['longitude', 'Longitude', 'number']]],
    Planning: ['collectes', [['point_id', 'Point', 'ref', 'points'], ['categorie_id', 'Catégorie', 'ref', 'categories'], ['date_collecte', 'Date', 'datetime-local'], ['statut', 'Statut', 'select', ['planifiee', 'effectuee', 'annulee']]]],
    Catégories: ['categories', [['nom', 'Nom', 'text'], ['consigne_tri', 'Consigne de tri', 'text']]],
    Campagnes: ['campagnes', [['titre', 'Titre', 'text'], ['description', 'Description', 'text'], ['date_debut', 'Début', 'date'], ['date_fin', 'Fin', 'date']]],
    'Indicateurs ODD': ['indicateurs', [['nom', 'Indicateur', 'text'], ['numero_odd', 'ODD n°', 'number'], ['unite', 'Unité', 'text'], ['valeur_cible', 'Cible', 'number']]],
    Mesures: ['mesures', [['indicateur_id', 'Indicateur', 'ref', 'indicateurs'], ['valeur', 'Valeur', 'number'], ['date_mesure', 'Date', 'date']]],
};

module.exports = { STATUTS, PAGES };