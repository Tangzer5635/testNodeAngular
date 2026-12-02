// Rôles possibles d'un utilisateur
export const ROLES = ['client', 'vip', 'gestionnaire', 'admin'];

// Catégorie dont les vêtements sont réservés aux VIP (le gestionnaire les voit pour les gérer)
export const CATEGORIE_VIP = 'vip';
export const peutVoirVip = (role) => role === 'vip' || role === 'gestionnaire';
