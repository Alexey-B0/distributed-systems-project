FROM node:20-alpine

WORKDIR /rest-to-kill

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm install

EXPOSE 8000

CMD ["npm","run","dev","--","--host","0.0.0.0"]