FROM node:22

WORKDIR /app

COPY ./package.json .
COPY ./package-lock.json .

# npm install

RUN npm install

COPY . .

CMD ["npm" , "run","dev"]
