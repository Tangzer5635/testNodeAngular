// Données de départ du catalogue : 5 catégories × 15 vêtements, plus la collection VIP.
// [nom, prix, image, description]

export const TAILLES = {
  haut: ['XS', 'S', 'M', 'L', 'XL'],
  bas: ['36', '38', '40', '42', '44', '46'],
};

export const CATALOGUE = {
  't-shirts': {
    tailles: 'haut',
    vetements: [
      ['T-shirt blanc classique', 19.99, 'tshirt-blanc.jpg', 'Le basique absolu. Va avec tout, même avec un lundi matin.'],
      ['T-shirt noir oversize', 24.99, 'tshirt-noir.jpg', 'Coupe large, imprimé discret, attitude incluse.'],
      ['T-shirt coton bio', 22.99, 'tshirt-blanc-bio.jpg', 'Coton biologique épais. La planète dit merci.'],
      ['T-shirt noir col rond', 19.99, 'tshirt-noir-col-rond.jpg', 'Le noir qui ne délave pas. Promis juré.'],
      ['Marinière du port', 29.99, 'tshirt-mariniere.jpg', 'Rayures marines. Odeur d\'embruns non fournie.'],
      ['Polo bleu piscine', 34.99, 'polo-bleu.jpg', 'Col boutonné, swing de golf en option.'],
      ['T-shirt Nuage', 21.99, 'tshirt-blanc.jpg', 'Tellement léger qu\'on oublie qu\'on le porte.'],
      ['T-shirt Minuit', 23.99, 'tshirt-noir.jpg', 'Pour les sorties qui finissent (beaucoup) trop tard.'],
      ['T-shirt Terrasse', 27.99, 'tshirt-blanc-bio.jpg', 'Respirant, taillé pour les apéros de juin.'],
      ['T-shirt Ninja', 19.99, 'tshirt-noir-col-rond.jpg', 'Discret. Très discret. Vous ne l\'avez jamais vu.'],
      ['Marinière Corsaire', 32.99, 'tshirt-mariniere.jpg', 'Pour aborder les soldes à l\'abordage.'],
      ['Polo Club', 39.99, 'polo-bleu.jpg', 'Le polo du club dont vous êtes le seul membre.'],
      ['T-shirt Craie', 18.99, 'tshirt-blanc.jpg', 'Blanc mat, coupe droite, zéro prise de tête.'],
      ['T-shirt Encre', 22.99, 'tshirt-noir.jpg', 'Noir profond comme un café serré.'],
      ['T-shirt Atelier', 26.99, 'tshirt-blanc-bio.jpg', 'Coton épais qui garde sa forme lavage après lavage.'],
    ],
  },

  chemises: {
    tailles: 'haut',
    vetements: [
      ['Chemise oxford bleue', 49.99, 'chemise-oxford-bleue.jpg', 'Toile oxford bleu ciel, col boutonné, coupe droite.'],
      ['Chemise grise', 44.99, 'chemise-grise.jpg', 'Coton léger, se porte ouverte ou fermée selon l\'humeur.'],
      ['Chemise blanche', 44.99, 'chemise-blanche.jpg', 'Popeline blanche, du bureau au mariage du cousin.'],
      ['Chemise à carreaux', 46.99, 'chemise-carreaux.jpg', 'Carreaux noirs et gris, coton brossé tout doux.'],
      ['Chemise en flanelle', 52.99, 'chemise-flanelle.jpg', 'Flanelle chaude pour la mi-saison.'],
      ['Chemise Entretien d\'embauche', 54.99, 'chemise-blanche.jpg', 'Repassée d\'avance. Le stress, lui, n\'est pas inclus.'],
      ['Chemise Bûcheron', 49.99, 'chemise-flanelle.jpg', 'Chaude comme un feu de camp. Hache non fournie.'],
      ['Chemise Brume', 42.99, 'chemise-grise.jpg', 'Un gris doux pour les matins sans soleil.'],
      ['Chemise Ciel d\'été', 47.99, 'chemise-oxford-bleue.jpg', 'Le bleu d\'un après-midi sans nuage.'],
      ['Chemise Grunge', 45.99, 'chemise-carreaux.jpg', 'Idéale pour ressortir les vieux vinyles.'],
      ['Chemise Dimanche', 39.99, 'chemise-blanche.jpg', 'Pour les brunchs qui durent jusqu\'à 16 h.'],
      ['Chemise Cabane', 55.99, 'chemise-flanelle.jpg', 'Feu de cheminée, chocolat chaud, chemise Cabane.'],
      ['Chemise Bureau cool', 48.99, 'chemise-oxford-bleue.jpg', 'Sérieuse en réunion, détendue à l\'afterwork.'],
      ['Chemise Béton', 43.99, 'chemise-grise.jpg', 'Minimaliste, urbaine, increvable.'],
      ['Chemise Festival', 44.99, 'chemise-carreaux.jpg', 'Résiste à la boue, à la pluie et aux concerts.'],
    ],
  },

  sweats: {
    tailles: 'haut',
    vetements: [
      ['Sweat beige', 44.99, 'sweat-beige.jpg', 'Sweat beige minimaliste pour un look casual.'],
      ['Sweat à capuche gris', 39.99, 'sweat-gris.jpg', 'Coton doux et poche kangourou.'],
      ['Hoodie blanc', 49.99, 'hoodie-blanc.jpg', 'Molleton blanc cassé, capuche doublée, coupe ample.'],
      ['Hoodie noir', 49.99, 'hoodie-noir.jpg', 'Le hoodie noir de tous les jours.'],
      ['Hoodie marron', 54.99, 'hoodie-marron.jpg', 'Brun chocolat, coton épais.'],
      ['Hoodie Abeille', 54.99, 'hoodie-jaune.jpg', 'Jaune et noir. Bzzz.'],
      ['Pull en laine gris', 69.99, 'pull-laine-gris.jpg', 'Laine mérinos qui ne gratte pas.'],
      ['Pull en maille marron', 64.99, 'pull-maille-marron.jpg', 'Grosse maille, chaleur garantie.'],
      ['Pull rouille', 64.99, 'pull-rouille.jpg', 'Couleur automne, finitions brutes.'],
      ['Pull marguerites', 59.99, 'pull-vert-marguerites.jpg', 'Brodé de fleurs, pour les jours où on a besoin de printemps.'],
      ['Hoodie Canapé', 46.99, 'sweat-gris.jpg', 'Conçu pour les marathons de séries.'],
      ['Sweat Sable', 42.99, 'sweat-beige.jpg', 'La couleur de la plage, sans le sable dans les chaussures.'],
      ['Hoodie Cacao', 52.99, 'hoodie-marron.jpg', 'Aussi réconfortant qu\'un chocolat chaud.'],
      ['Pull Grand-mère', 57.99, 'pull-laine-gris.jpg', 'Tricoté avec amour (par une machine).'],
      ['Hoodie Fantôme', 49.99, 'hoodie-blanc.jpg', 'Bouh. Il est tout doux.'],
    ],
  },

  vestes: {
    tailles: 'haut',
    vetements: [
      ['Veste en jean', 69.99, 'veste-jean.jpg', 'Jean brut, col en velours côtelé.'],
      ['Blouson noir', 89.99, 'blouson-noir.jpg', 'Blouson noir élégant avec fermeture zippée.'],
      ['Bomber marron', 99.99, 'bomber-marron.jpg', 'Bords côtelés, doublure légère.'],
      ['Veste en cuir camel', 189.99, 'veste-cuir-camel.jpg', 'Cuir pleine fleur qui se patine avec le temps.'],
      ['Veste en jean verte', 74.99, 'veste-jean-verte.jpg', 'Denim vert sauge, coupe trucker.'],
      ['Veste en jean délavée', 69.99, 'veste-jean-delavee.jpg', 'Délavage clair, esprit vintage.'],
      ['Blouson zippé noir', 79.99, 'blouson-zippe-noir.jpg', 'Léger, déperlant, zip intégral.'],
      ['Manteau en laine camel', 219.99, 'manteau-camel.jpg', 'Laine mélangée, coupe longue.'],
      ['Manteau croisé marron', 239.99, 'manteau-croise.jpg', 'Revers crantés, double boutonnage.'],
      ['Manteau droit cognac', 199.99, 'manteau-cognac.jpg', 'Intemporel. Vos petits-enfants vous le piqueront.'],
      ['Perfecto Rock\'n\'roll', 129.99, 'blouson-noir.jpg', 'Guitare électrique vendue séparément.'],
      ['Bomber Aviateur', 109.99, 'bomber-marron.jpg', 'Lunettes de pilote fortement conseillées.'],
      ['Veste Road-trip', 79.99, 'veste-jean.jpg', 'Faite pour les longues routes et les stations-service.'],
      ['Coupe-vent Tempête', 84.99, 'blouson-zippe-noir.jpg', 'La pluie glisse dessus. Les soucis aussi.'],
      ['Manteau Inspecteur', 249.99, 'manteau-croise.jpg', 'Pour mener l\'enquête avec classe.'],
    ],
  },

  pantalons: {
    tailles: 'bas',
    vetements: [
      ['Jean slim bleu', 49.99, 'jean-bleu.jpg', 'Coupe moderne et confortable.'],
      ['Pantalon cargo beige', 54.99, 'cargo-beige.jpg', 'Plein de poches pratiques.'],
      ['Jean droit brut', 59.99, 'jean-brut.jpg', 'Denim bleu nuit qui se forme à vous.'],
      ['Jean noir', 54.99, 'jean-noir.jpg', 'Noir profond, légèrement stretch.'],
      ['Jean regular délavé', 49.99, 'jean-delave.jpg', 'Le jean qui va avec tout.'],
      ['Chino marron', 54.99, 'chino-marron.jpg', 'Sergé de coton couleur tabac.'],
      ['Cargo Explorateur', 59.99, 'cargo-beige.jpg', 'Huit poches. Vous ne perdrez plus jamais vos clés (ou si).'],
      ['Jean Rockeur', 57.99, 'jean-noir.jpg', 'Testé en pogo, approuvé.'],
      ['Jean 90\'s', 52.99, 'jean-delave.jpg', 'Retour vers le futur, version denim.'],
      ['Chino Golf', 49.99, 'chino-marron.jpg', 'Chic sur le green, même si vous ratez tous vos putts.'],
      ['Jean Brut de décoffrage', 64.99, 'jean-brut.jpg', 'Raide au début, parfait après trois semaines.'],
      ['Jean Skate', 47.99, 'jean-bleu.jpg', 'Résiste aux chutes. Vos genoux, moins.'],
      ['Cargo Safari', 56.99, 'cargo-beige.jpg', 'Pour partir à l\'aventure… ou au supermarché.'],
      ['Jean Midnight', 58.99, 'jean-noir.jpg', 'Pour les sorties nocturnes en toute discrétion.'],
      ['Chino Tabac', 51.99, 'chino-marron.jpg', 'Élégant sans en faire trop.'],
    ],
  },

  // Réservée aux membres VIP (voir CATEGORIE_VIP dans src/roles.js)
  vip: {
    tailles: 'haut',
    vetements: [
      ['Veste cuir Signature', 349.99, 'veste-cuir-camel.jpg', 'Édition limitée, numérotée. Le cuir camel dans sa version la plus fine.'],
      ['Manteau Diplomate', 399.99, 'manteau-croise.jpg', 'Double boutonnage, doublure en soie. Pour les réunions au sommet.'],
      ['Bomber Night Club', 229.99, 'bomber-marron.jpg', 'Le bomber qui ne fait pas la queue à l\'entrée.'],
      ['Hoodie Coulisses', 149.99, 'hoodie-noir.jpg', 'Celui qu\'on porte backstage. Molleton japonais.'],
      ['Pull Cachemire Gris', 259.99, 'pull-laine-gris.jpg', 'Cachemire pur. On ne le prête à personne.'],
      ['Manteau Cognac Prestige', 379.99, 'manteau-cognac.jpg', 'Coupe sur mesure, boutons en corne véritable.'],
    ],
  },
};
