FROM node:24-alpine

RUN apk add --no-cache openssl

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json prisma.config.js ./
COPY prisma ./prisma
RUN npm ci

COPY . .
# Le back doit pouvoir écrire les photos envoyées depuis l'admin
RUN chown -R node:node public

USER node

EXPOSE 3000
# Crée / met à jour les tables à partir de schema.prisma, puis lance l'API
CMD ["sh", "-c", "npx prisma db push && node index.js"]
