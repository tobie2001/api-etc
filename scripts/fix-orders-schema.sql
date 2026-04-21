-- À exécuter si la table "orders" contient déjà des données et que la sync échoue
-- (erreur "customerId contains null values").
-- Vide la table pour permettre à TypeORM d'ajouter customerId NOT NULL.

TRUNCATE TABLE orders;

-- Redémarrer l'application ensuite : npm run start:dev
