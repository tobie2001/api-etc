export * from './details-location.dto';
export * from './details-pieces.dto';
export * from './details-transport.dto';
// Pour TRANSIT, on ne ré-exporte que le DTO, pas les constantes TONNAGE_UNITS / TonnageUnit
export { DetailsTransitDto } from './details-transit.dto';
