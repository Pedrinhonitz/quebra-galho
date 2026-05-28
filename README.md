# QuebraGalho

Plataforma de serviços para casa — monorepo com backend (NestJS), frontend (Next.js) e Postgres via Docker.

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Compose incluso)
- `make` (já vem no macOS; no Linux: `sudo apt install make`)

## Como rodar (primeira vez)

```bash
git clone <url-do-repositorio>
cd engsoftware2/src

# Primeira vez ou quando mudar Dockerfile / package.json
make start
```

Isso constrói as imagens e sobe os containers: Postgres, backend e frontend.

## Uso diário

```bash
cd src

make up      # sobe o ambiente (rápido, sem rebuild)
make down    # para os containers
```

Só rode `make build` ou `make start` de novo se alterar dependências (`package.json`, `yarn.lock`) ou Dockerfiles.

## URLs

| Serviço   | URL |
|-----------|-----|
| Frontend  | http://localhost:3000 |
| Backend   | http://localhost:3001 |
| Health    | http://localhost:3001/api/health |
| Postgres  | `localhost:5433` (user/senha/db: `quebra_galho`) |

## Testes

```bash
cd src
make test
```

## Git — estrutura do repositório

O Git fica **só na raiz** (`engsoftware2/`). Não rode `git init` dentro de `src/`.

Se `git add .` falhar com `'src/' does not have a commit checked out`, remova o Git aninhado:

```bash
rm -rf src/.git
git add .
```

## O que o `.gitignore` exclui

- `node_modules/`, `dist/`, `.next/` — dependências e build
- `.env` — segredos locais (use os `.env.example` como referência)
- `ui/` — exports de design do Stitch (assets brutos)
- `.venv/` — ambientes Python temporários

## Rodar em outra máquina

1. Clone o repositório
2. Instale Docker Desktop e inicie o daemon
3. Na pasta `src/`:

```bash
make start   # primeira vez
make up      # dias seguintes
```

Não é necessário instalar Node/yarn na máquina host — tudo roda nos containers. Volumes Docker guardam `node_modules` entre reinícios.

Para reset completo (apaga banco e caches):

```bash
cd src
docker compose down -v
make start
```

## Variáveis de ambiente

O `docker-compose.yaml` já define variáveis para desenvolvimento. Para rodar backend/frontend **fora** do Docker, copie os exemplos:

```bash
cp src/backend/.env.example src/backend/.env
cp src/frontend/.env.example src/frontend/.env
```
