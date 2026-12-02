import prisma from '../src/config/prisma.js';

const TAILLES = ['S', 'M', 'L', 'XL'];

const VETEMENTS = [
  { nom: 'T-shirt blanc classique', prix: 19.99, image: 'tshirt-blanc.jpg', categorie: 't-shirts' },
  { nom: 'T-shirt noir oversize', prix: 24.99, image: 'tshirt-noir.jpg', categorie: 't-shirts' },
  { nom: 'Jean slim bleu', prix: 49.99, image: 'jean-bleu.jpg', categorie: 'pantalons' },
  { nom: 'Pantalon cargo beige', prix: 54.99, image: 'cargo-beige.jpg', categorie: 'pantalons' },
  { nom: 'Veste en jean', prix: 69.99, image: 'veste-jean.jpg', categorie: 'vestes' },
  { nom: 'Blouson noir', prix: 89.99, image: 'blouson-noir.jpg', categorie: 'vestes' },
  { nom: 'Sweat à capuche gris', prix: 39.99, image: 'sweat-gris.jpg', categorie: 'sweats' },
  { nom: 'Sweat beige', prix: 44.99, image: 'sweat-beige.jpg', categorie: 'sweats' },
];

if ((await prisma.categorie.count()) > 0) {
  console.log('La base contient déjà des données : rien à faire');
} else {
  for (const nom of ['t-shirts', 'pantalons', 'vestes', 'sweats']) {
    await prisma.categorie.create({ data: { nom } });
  }
  for (const { categorie, ...vetement } of VETEMENTS) {
    await prisma.vetement.create({
      data: {
        ...vetement,
        categorie: { connect: { nom: categorie } },
        stocks: { create: TAILLES.map((taille) => ({ taille, quantite: 10 })) },
      },
    });
  }
  console.log(`${VETEMENTS.length} vêtements ajoutés`);
}

await prisma.$disconnect();
