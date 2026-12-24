-- Membresía anual de /planes y monto del anticipo de cada cita.
--
-- Solo añade: columnas opcionales y una tabla nueva. No toca citas existentes.
-- Idempotente: se puede ejecutar aunque un `prisma db push` ya la haya aplicado.
-- Debe aplicarse ANTES de desplegar el código: Prisma lee todas las columnas del
-- modelo y, sin ellas, cualquier consulta de citas responde P2022.

ALTER TABLE "Appointment"
  ADD COLUMN IF NOT EXISTS "depositAmount" INTEGER,
  ADD COLUMN IF NOT EXISTS "depositCurrency" TEXT,
  ADD COLUMN IF NOT EXISTS "stripeSessionId" TEXT;

DO $$ BEGIN
  CREATE TYPE "MembershipStatus" AS ENUM ('PENDING', 'ACTIVE', 'CANCELED');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "Membership" (
  "id" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "plan" TEXT NOT NULL,
  "price" INTEGER NOT NULL,
  "currency" TEXT NOT NULL,
  "status" "MembershipStatus" NOT NULL DEFAULT 'PENDING',
  "paidAt" TIMESTAMP(3),
  "startsAt" TIMESTAMP(3),
  "endsAt" TIMESTAMP(3),
  "stripeSessionId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Membership_customerId_status_idx" ON "Membership"("customerId", "status");
CREATE INDEX IF NOT EXISTS "Membership_status_createdAt_idx" ON "Membership"("status", "createdAt");

DO $$ BEGIN
  ALTER TABLE "Membership" ADD CONSTRAINT "Membership_customerId_fkey"
    FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
