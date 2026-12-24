-- Opciones de pago de Runas y Registros Akáshicos.
-- Se conserva el monto histórico de cada cita y el campo depositAmount sigue
-- siendo el cargo pactado para el webhook de Stripe (anticipo o total).
-- Aplicar antes de desplegar el código; no modifica citas existentes.
ALTER TABLE "Appointment"
  ADD COLUMN IF NOT EXISTS "paymentOption" TEXT,
  ADD COLUMN IF NOT EXISTS "remainingAmount" INTEGER;
