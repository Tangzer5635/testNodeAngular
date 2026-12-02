import prisma from '../src/config/prisma.js';
import { CATALOGUE, TAILLES } from './catalogue.js';

// Remet le catalogue à zéro (vêtements, stocks, catégories) puis le recrée.
// Les comptes et les commandes sont conservés.
await prisma.vetement.deleteMany();
await prisma.categorie.deleteMany();

let numero = 0;
for (const [nomCategorie, { tailles, vetements }] of Object.entries(CATALOGUE)) {
  const categorie = await prisma.categorie.create({ data: { nom: nomCategorie } });

  for (const [nom, prix, image, description] of vetements) {
    numero++;
    await prisma.vetement.create({
      data: {
        nom,
        prix,
        image,
        description,
        categorieId: categorie.id,
        // Stock entre 0 et 15 selon le vêtement et la taille (quelques tailles épuisées)
        stocks: {
          create: TAILLES[tailles].map((taille, i) => ({ taille, quantite: (numero * 7 + i * 3) % 16 })),
        },
      },
    });
  }
}

console.log(`${numero} vêtements ajoutés`);
await prisma.$disconnect();
