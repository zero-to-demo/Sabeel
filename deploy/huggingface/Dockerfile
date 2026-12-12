# Ask assistant server for Hugging Face Spaces (Docker SDK, free CPU).
# The Space repo is built by scripts/prepareHuggingFace.mjs: it holds this file,
# server/, and the two shared files the server imports from src/.
FROM node:22-slim

# Spaces run the container as user 1000, which is the built-in "node" user.
USER node
ENV HOME=/home/node \
    NODE_ENV=production \
    PORT=7860
WORKDIR /home/node/app

COPY --chown=node server/package.json server/package-lock.json ./server/
RUN cd server && npm ci

COPY --chown=node server ./server
COPY --chown=node src ./src

WORKDIR /home/node/app/server
EXPOSE 7860
# Keys come from the Space's "Secrets" settings as environment variables.
CMD ["npm", "start"]
