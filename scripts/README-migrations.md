# Scripts de migration / correctifs

## Projets (nouveau schéma)

La table `projets` utilise maintenant :
- **customerId** (client = User CUSTOMER)
- **assignedToUserId** (USER assigné, optionnel)
- **statut** en anglais : `PENDING`, `IN_PROGRESS`, `COMPLETED`

### Option A : Table projets vide ou sans données à garder

En base, exécuter (voir aussi **`fix-projets-schema.sql`**) :

```sql
TRUNCATE TABLE projets;
```

Puis redémarrer l’app. TypeORM recréera les colonnes avec le bon schéma.

### Option B : Garder les données existantes

1. Exécuter le script **`migrate-projets-to-new-schema.sql`** dans votre client PostgreSQL (pgAdmin, DBeaver, `psql`, etc.).
2. Le script :
   - ajoute `customerId` et `assignedToUserId` s’ils n’existent pas ;
   - convertit le statut français → anglais (En attente → PENDING, etc.) ;
   - remplit `customerId` avec le premier utilisateur **CUSTOMER** trouvé en base (à ajuster manuellement si besoin) ;
   - supprime les anciennes colonnes `client` et `responsable`.
3. S’il n’y a aucun utilisateur avec le rôle CUSTOMER, les lignes gardent `customerId` NULL : créez au moins un client ou supprimez les projets concernés avant de rendre `customerId` NOT NULL.
4. Redémarrer l’application.

---

## Orders (schéma avec customerId)

Si la sync échoue avec « customerId contains null values » :

```sql
TRUNCATE TABLE orders;
```

Puis redémarrer l’app. Voir aussi `fix-orders-schema.sql`.

---

## Users (schéma avec role, uuid, etc.)

Si la sync échoue sur la table `users` :

```sql
TRUNCATE TABLE users CASCADE;
```

Puis redémarrer l’app. Voir aussi `fix-users-schema.sql`.
