-- Si la sync échoue (customerId contains null values OU invalid input value for enum projets_statut_enum: "PENDING").
-- L’ancien enum "projets_statut_enum" a les valeurs françaises ; il faut le supprimer pour que TypeORM recrée le bon (PENDING, IN_PROGRESS, COMPLETED).

DROP TABLE IF EXISTS projets CASCADE;
DROP TYPE IF EXISTS projets_statut_enum;
-- Ne pas supprimer projets_interchanges_enum (En attente, Validée) : l’entité l’utilise encore.

-- Redémarrer l’application ensuite : npm run start:dev
