/**
 * Structures des champs "details" par type de commande.
 * Utiliser exactement ces champs pour garder la cohérence (API + frontend).
 */

export type DurationUnit = 'jour' | 'semaine' | 'mois' | 'annee';

/** Une ligne de location (un véhicule) */
export interface DetailsLocationVehiculeLine {
  vehicleId: string;
  duration: number;
  durationUnit: DurationUnit;
  commentaire?: string;
}

/** Détails pour LOCATION_VEHICULE (plusieurs véhicules possibles, comme les pièces) */
export interface DetailsLocationVehicule {
  lines: DetailsLocationVehiculeLine[];
  commentaire?: string;
}

/** Ligne de commande pour PIECES */
export interface DetailsPiecesLine {
  pieceId: string;
  quantity: number;
}

/** Détails pour PIECES */
export interface DetailsPieces {
  lines: DetailsPiecesLine[];
  commentaire?: string;
}

/** Unité du tonnage pour TRANSPORT / TRANSIT */
export type TonnageUnit = 'kg' | 't';

/** Détails pour TRANSPORT */
export interface DetailsTransport {
  depart: string;
  destination: string;
  /** Valeur du tonnage */
  tonnage?: number;
  /** Unité : kg ou t (défaut kg si absent) */
  tonnageUnit?: TonnageUnit;
  typeMarchandise?: string;
  dateLivraison?: string;
  note?: string;
  /**
   * Lien du bordereau de réception.
   * Renseigné automatiquement par le service lors du passage à "Terminée".
   * Peut aussi être fourni par l'admin dans updateOrderDto.details.
   */
  deliveryNoteLink?: string;
  /**
   * Date réelle de livraison (renseignée automatiquement lors du passage à "Terminée").
   */
  actualDeliveryAt?: string;
}

/** Détails pour TRANSIT */
export interface DetailsTransit {
  depart: string;
  destination: string;
  /** Valeur du tonnage */
  tonnage?: number;
  /** Unité : kg ou t (défaut kg si absent) */
  tonnageUnit?: TonnageUnit;
  typeMarchandise?: string;
  datePrevue?: string;
  /**
   * Date réelle de livraison (renseignée automatiquement lors du passage à "Terminée").
   */
  dateLivraison?: string;
  note?: string;
}

/** Exemples valides pour chaque type (à utiliser dans les appels API). */
export const ORDER_DETAILS_EXAMPLES = {
  LOCATION_VEHICULE: {
    lines: [
      {
        vehicleId: '123e4567-e89b-12d3-a456-426614174000',
        duration: 2,
        durationUnit: 'semaine',
        commentaire: 'Véhicule avec chauffeur',
      },
      {
        vehicleId: '123e4567-e89b-12d3-a456-426614174001',
        duration: 1,
        durationUnit: 'mois',
      },
    ],
    commentaire: 'Location multiple',
  } as DetailsLocationVehicule,

  PIECES: {
    lines: [
      { pieceId: '123e4567-e89b-12d3-a456-426614174001', quantity: 2 },
      { pieceId: '123e4567-e89b-12d3-a456-426614174002', quantity: 5 },
    ],
    commentaire: 'Livraison souhaitée avant vendredi',
  } as DetailsPieces,

  TRANSPORT: {
    depart: 'Paris, France',
    destination: 'Lyon, France',
    tonnage: 12.5,
    tonnageUnit: 'kg',
    typeMarchandise: 'Containers',
    dateLivraison: '2024-03-15',
    note: 'Fragile',
    // ✅ Renseigné automatiquement par le service lors du passage à "Terminée"
    deliveryNoteLink: 'https://example.com/bordereau.pdf',
    actualDeliveryAt: '2024-03-15T10:30:00.000Z',
  } as DetailsTransport,

  TRANSIT: {
    depart: 'Douala',
    destination: 'Yaoundé',
    tonnage: 1500,
    tonnageUnit: 'kg',
    typeMarchandise: 'Marchandises diverses',
    datePrevue: '2024-03-20',
    note: 'Transit douanier',
    // ✅ Renseigné automatiquement par le service lors du passage à "Terminée"
    dateLivraison: '2024-03-20T09:00:00.000Z',
  } as DetailsTransit,
};