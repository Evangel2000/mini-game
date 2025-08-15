# Stage 1: Build
FROM node:20
WORKDIR /mini-game

# Copy package files and install dependencies
COPY package*.json .
RUN npm install

# Copy source files
COPY . .

# Expose the port
EXPOSE 3000

# Start the app
CMD ["npm", "run", "dev"]