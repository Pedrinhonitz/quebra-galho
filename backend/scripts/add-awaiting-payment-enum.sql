-- Run once against PostgreSQL if AWAITING_PAYMENT is missing from the enum.
-- Example: docker exec -i quebra-galho-postgres psql -U quebra-galho -d quebra-galho < backend/scripts/add-awaiting-payment-enum.sql

ALTER TYPE "service_requests_status_enum" ADD VALUE IF NOT EXISTS 'AWAITING_PAYMENT' BEFORE 'PENDING';
