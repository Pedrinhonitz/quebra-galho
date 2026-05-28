export DOCKER_BUILDKIT=1
export COMPOSE_BAKE=true

build:
	docker compose build --parallel

up:
	docker compose up -d

down:
	docker compose down

start: build up

test:
	cd backend && yarn test && yarn test:e2e
	cd frontend && yarn test
