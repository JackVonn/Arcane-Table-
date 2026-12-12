# Arcane Table as one container: the game pages plus the small server that holds the rooms.
# Build:  docker build -t arcane-table .
# Run:    docker run -p 8787:8787 arcane-table      then open http://localhost:8787
# See HOSTING.txt for putting it on the internet (AWS).
FROM mcr.microsoft.com/powershell:latest

# Ties the image to its GitHub repository, so the repository's own build may publish it there
LABEL org.opencontainers.image.source="https://github.com/JackVonn/Arcane-Table-"
LABEL org.opencontainers.image.description="Arcane Table: the game pages and the room server"

WORKDIR /app
COPY server.ps1 arcane-table.html card-finder.html magic-rules.html ./
COPY battlefields ./battlefields

# Card data, card pictures and saved rooms are written here while people play. Mount something that
# outlives the container on /app/cache (CACHE_DIR points elsewhere) and games survive a new deployment.
RUN mkdir -p /app/cache && useradd --system --create-home arcane && chown -R arcane /app/cache
USER arcane
ENV HOME=/home/arcane POWERSHELL_TELEMETRY_OPTOUT=1
VOLUME /app/cache

# PORT: the port to listen on. WORKERS: threads for card lookups and pictures, so one slow download
# does not hold up everyone's game. CARD_TTL: seconds a saved Scryfall answer is used before asking
# again (a day by default), which keeps a shared server well inside Scryfall's rate limit.
ENV PORT=8787 WORKERS=6 CARD_TTL=86400
EXPOSE 8787
CMD ["pwsh", "-NoLogo", "-NoProfile", "-File", "/app/server.ps1"]
