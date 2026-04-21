-- À exécuter uniquement si vous acceptez de perdre les données actuelles.
-- Permet à TypeORM synchronize de recréer la colonne email (NOT NULL) sans erreur.

TRUNCATE TABLE users CASCADE;

-- Redémarrer l'application ensuite : npm run start:dev
