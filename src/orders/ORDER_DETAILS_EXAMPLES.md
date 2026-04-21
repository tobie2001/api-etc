# Exemples de commandes par type de service

Remplacer `CUSTOMER_UUID` par l’ID (UUID) d’un client existant (module customers).

---

## 1. Location de véhicule(s) (`orderType: "LOCATION_VEHICULE"`)

Plusieurs véhicules peuvent être commandés dans une même commande (comme les pièces). La durée est exprimée par un nombre + une unité (jour, semaine, mois, annee). La date prévue est portée par le champ `date` de la commande.

```json
{
  "customerId": "CUSTOMER_UUID",
  "orderType": "LOCATION_VEHICULE",
  "date": "2024-03-01",
  "details": {
    "lines": [
      {
        "vehicleId": "UUID_VEHICULE_1",
        "duration": 2,
        "durationUnit": "semaine",
        "commentaire": "Véhicule avec chauffeur"
      },
      {
        "vehicleId": "UUID_VEHICULE_2",
        "duration": 1,
        "durationUnit": "mois"
      }
    ],
    "commentaire": "Location multiple"
  }
}
```

| Champ               | Type    | Obligatoire |
|---------------------|---------|-------------|
| lines               | tableau | oui         |
| lines[].vehicleId   | UUID    | oui         |
| lines[].duration    | number  | oui         |
| lines[].durationUnit| string  | oui         (jour \| semaine \| mois \| annee) |
| lines[].commentaire | string  | non         |
| commentaire         | string  | non         |

---

## 2. Commande de pièces (`orderType: "PIECES"`)

```json
{
  "customerId": "CUSTOMER_UUID",
  "orderType": "PIECES",
  "date": "2024-03-01",
  "details": {
    "lines": [
      { "pieceId": "UUID_PIECE_1", "quantity": 2 },
      { "pieceId": "UUID_PIECE_2", "quantity": 5 }
    ],
    "commentaire": "Livraison souhaitée avant vendredi"
  }
}
```

| Champ        | Type   | Obligatoire |
|-------------|--------|-------------|
| lines      | tableau| oui         |
| lines[].pieceId  | UUID   | oui  |
| lines[].quantity| number | oui  |
| commentaire| string | non         |

---

## 3. Service de transport (`orderType: "TRANSPORT"`)

```json
{
  "customerId": "CUSTOMER_UUID",
  "orderType": "TRANSPORT",
  "date": "2024-03-01",
  "details": {
    "depart": "Paris, France",
    "destination": "Lyon, France",
    "tonnage": 12.5,
    "tonnageUnit": "kg",
    "typeMarchandise": "Containers",
    "dateLivraison": "2024-03-15",
    "note": "Fragile"
  }
}
```

| Champ          | Type   | Obligatoire | Description      |
|----------------|--------|-------------|------------------|
| depart         | string | oui         |                  |
| destination    | string | oui         |                  |
| tonnage        | number | non         | valeur            |
| tonnageUnit    | string | non         | kg ou t (défaut kg) |
| typeMarchandise| string | non         |                  |
| dateLivraison  | date   | non         |                  |
| note           | string | non         |                  |

---

## 4. Service de transit (`orderType: "TRANSIT"`)

```json
{
  "customerId": "CUSTOMER_UUID",
  "orderType": "TRANSIT",
  "date": "2024-03-01",
  "details": {
    "depart": "Douala",
    "destination": "Yaoundé",
    "tonnage": 1500,
    "tonnageUnit": "kg",
    "typeMarchandise": "Marchandises diverses",
    "datePrevue": "2024-03-20",
    "note": "Transit douanier"
  }
}
```

| Champ          | Type   | Obligatoire | Description |
|----------------|--------|-------------|-------------|
| depart         | string | oui         |             |
| destination    | string | oui         |             |
| tonnage        | number | non         | valeur      |
| tonnageUnit    | string | non         | kg ou t (défaut kg) |
| typeMarchandise| string | non         |             |
| datePrevue     | date   | non         |             |
| note           | string | non         |             |

---

Les structures TypeScript sont définies dans `dto/order-details.schema.ts`.
