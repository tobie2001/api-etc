-- Migration: ancienne table projets -> nouveau schéma (customerId, assignedToUserId, statut en anglais)
-- À exécuter dans votre base PostgreSQL avant ou après avoir désactivé temporairement synchronize.
-- Si la table est vide, vous pouvez simplement faire TRUNCATE projets; et laisser TypeORM recréer les colonnes.

-- ========== 1. Ajouter les nouvelles colonnes (si pas déjà présentes) ==========
ALTER TABLE projets ADD COLUMN IF NOT EXISTS "customerId" uuid;
ALTER TABLE projets ADD COLUMN IF NOT EXISTS "assignedToUserId" uuid;

-- ========== 2. Migrer le statut (français -> anglais) ==========
-- À exécuter seulement si la colonne statut existe encore avec l’ancien enum (En attente, En cours, Terminée).
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projets' AND column_name = 'statut'
  ) AND EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_enum e ON t.oid = e.enumtypid
    WHERE t.typname IN ('statutprojet', 'StatutProjet')
    LIMIT 1
  ) THEN
    -- Créer le nouvel enum s’il n’existe pas
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'projectstatus') THEN
      CREATE TYPE projectstatus AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED');
    END IF;
    -- Colonne temporaire
    ALTER TABLE projets ADD COLUMN IF NOT EXISTS statut_new projectstatus;
    UPDATE projets SET statut_new = CASE
      WHEN statut::text = 'En attente' THEN 'PENDING'::projectstatus
      WHEN statut::text = 'En cours' THEN 'IN_PROGRESS'::projectstatus
      WHEN statut::text = 'Terminée' THEN 'COMPLETED'::projectstatus
      ELSE 'PENDING'::projectstatus
    END;
    ALTER TABLE projets DROP COLUMN statut;
    ALTER TABLE projets RENAME COLUMN statut_new TO statut;
    ALTER TABLE projets ALTER COLUMN statut SET DEFAULT 'PENDING'::projectstatus;
  END IF;
END $$;

-- ========== 3. Remplir customerId à partir du premier client (CUSTOMER) ==========
-- Si vous aviez une colonne "client" (nom), on ne peut pas faire la correspondance automatique.
-- On met un client existant (rôle CUSTOMER) pour toutes les lignes où customerId est NULL.
UPDATE projets p
SET "customerId" = (SELECT id FROM users WHERE role = 'CUSTOMER' LIMIT 1)
WHERE p."customerId" IS NULL;

-- ========== 4. Supprimer les anciennes colonnes (si elles existent) ==========
ALTER TABLE projets DROP COLUMN IF EXISTS client;
ALTER TABLE projets DROP COLUMN IF EXISTS responsable;

-- ========== 5. Rendre customerId obligatoire (si plus de NULL) ==========
-- Si des lignes ont encore customerId NULL (aucun user CUSTOMER en base), cette ligne échouera.
-- Dans ce cas : créez d’abord un client (CUSTOMER) ou supprimez les projets sans client.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM projets WHERE "customerId" IS NULL) THEN
    ALTER TABLE projets ALTER COLUMN "customerId" SET NOT NULL;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'customerId laissé nullable : aucun client en base ou projets sans client.';
END $$;

-- ========== 6. Contrainte de clé étrangère (optionnel) ==========
-- Décommentez si vous voulez ajouter les FK manuellement (TypeORM peut les gérer au prochain sync).
-- ALTER TABLE projets ADD CONSTRAINT fk_projets_customer
--   FOREIGN KEY ("customerId") REFERENCES users(id) ON DELETE CASCADE;
-- ALTER TABLE projets ADD CONSTRAINT fk_projets_assigned
--   FOREIGN KEY ("assignedToUserId") REFERENCES users(id) ON DELETE SET NULL;

-- Redémarrer l’application après la migration.
