// Fabrique un JWT pour les tests : seul le contenu compte, la signature n'est jamais vérifiée côté front
const base64url = (texte: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(texte)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export const fauxJeton = (contenu: object) => `${base64url('{"alg":"HS256"}')}.${base64url(JSON.stringify(contenu))}.signature`;

// Expire dans une heure
export const jetonDe = (role: 'client' | 'vip' | 'gestionnaire' | 'admin', nom = 'Léa') =>
  fauxJeton({ sub: 1, email: 'lea@test.fr', nom, role, exp: Math.floor(Date.now() / 1000) + 3600 });
