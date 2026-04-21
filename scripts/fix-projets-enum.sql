-- Corrige l'erreur: invalid input value for enum projets_statut_enum: "PENDING"
-- L'ancien enum (valeurs françaises) est encore en base ; il faut le supprimer pour que TypeORM recrée le bon.

-- À exécuter connecté à VOTRE base (celle dans .env DB_DATABASE).

DROP TABLE IF EXISTS projets CASCADE;
DROP TYPE IF EXISTS projets_statut_enum;
DROP TYPE IF EXISTS projets_interchanges_enum;

-- Ensuite : redémarrer l'app (npm run start:dev). TypeORM recréera la table et les enums avec PENDING, IN_PROGRESS, COMPLETED.
