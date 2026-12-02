import express from 'express';
import cors from 'cors';
import routes from './routes.js';
import { routeIntrouvable, gestionnaireErreurs } from './middlewares/erreurs.js';
import { DOSSIER_IMAGES } from './middlewares/upload.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' }));
app.use(express.json());
app.use('/images', express.static(DOSSIER_IMAGES));

app.use('/api', routes);

app.use(routeIntrouvable);
app.use(gestionnaireErreurs);

export default app;
