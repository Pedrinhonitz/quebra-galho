create-backend:
	cd backend
	npx @nestjs/cli new .

create-frontend:
	cd ../frontend
	npx create-next-app@latest . --ts

node-install:
	cd frontend && npm install
	cd backend && npm install

build:
	docker-compose up --build -d

build-fresh:
	docker-compose build --no-cache && docker-compose up -d

down: 
	docker-compose down

bash-backend:
	docker exec -it quebra-galho-backend /bin/bash

bash-frontend:
	docker exec -it  quebra-galho-frontend /bin/bash

bash-dataset:
	docker exec -it  quebra-galho-postgres /bin/bash

echo-user:
	echo "admin@admin.com"
	echo "admin"