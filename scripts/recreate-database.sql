-- ========== OPTION 1 : Supprimer puis recréer la BASE (PostgreSQL local) ==========
-- À exécuter connecté à une autre base (ex. postgres), en tant qu’admin.

-- Déconnecter les sessions (si "cannot drop database")
-- SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'ETC_DB' AND pid <> pg_backend_pid();

DROP DATABASE IF EXISTS "ETC_DB";
CREATE DATABASE "ETC_DB" WITH ENCODING = 'UTF8';

-- Remplacez ETC_DB par le nom de votre base (.env DB_DATABASE).


-- ========== OPTION 2 : Garder la base, supprimer toutes les TABLES (Neon, hébergeur, etc.) ==========
-- Si vous n’avez pas le droit de DROP DATABASE, exécutez ceci connecté à votre base (ETC_DB).

DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS projets CASCADE;
DROP TABLE IF EXISTS customer_profiles CASCADE;
DROP TABLE IF EXISTS driver_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS pieces CASCADE;
DROP TABLE IF EXISTS missions CASCADE;

DROP TYPE IF EXISTS projets_statut_enum;
DROP TYPE IF EXISTS projets_interchanges_enum;
DROP TYPE IF EXISTS orders_ordertype_enum;
DROP TYPE IF EXISTS orders_statut_enum;
DROP TYPE IF EXISTS users_role_enum;

-- Redémarrer l’application : npm run start:dev
-- TypeORM recréera tables et enums.
