/**
 * Rôles utilisateur de l'application.
 * - SUPER_USER : administrateur principal unique (interface admin)
 * - USER : administrateurs par module (interface admin)
 * - CUSTOMER : client (module customers)
 * - DRIVER : conducteur (module drivers)
 * - TRANSPORT : administrateur transport (interface admin)
 * - TRANSIT : administrateur transit (interface admin)
 * - BOUTIQUE : administrateur boutique (interface admin)
 */
export enum UserRole {
  SUPER_USER = 'SUPER_USER',
  USER = 'USER',
  CUSTOMER = 'CUSTOMER',
  DRIVER = 'DRIVER',
  TRANSPORT = 'TRANSPORT',
  TRANSIT = 'TRANSIT',
  BOUTIQUE = 'BOUTIQUE',
}

export const ADMIN_ROLES = [UserRole.SUPER_USER, UserRole.USER, UserRole.TRANSPORT, UserRole.TRANSIT, UserRole.BOUTIQUE];
