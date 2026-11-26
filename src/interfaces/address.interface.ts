export interface Address {
  firstName: string;
  lastName: string;
  address: string;
  address2?: string;
  postalCode?: string;
  noStreetName?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  phone: string;
  city: string;
  state: string;
  zoneId: string;
}
