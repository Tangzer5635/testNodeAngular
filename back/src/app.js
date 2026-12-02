import express from 'express';
import cors from 'cors';
import path from 'node:path';
import routes from './routes.js';
import { routeIntrouvable, gestionnaireErreurs } from './middlewares/erreurs.js';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' }));
app.use(express.json());
app.use('/images', express.static(path.join(import.meta.dirname, '..', 'public', 'images')));

app.use('/api', routes);

app.use(routeIntrouvable);
app.use(gestionnaireErreurs);

export default app;
