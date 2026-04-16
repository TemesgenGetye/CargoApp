export type CargoType = {
  id: number;
  name: string;
  requires_special_vehicle: boolean;
  fragile: boolean;
  hazardous: boolean;
};

export type CreateShipmentPayload = {
  pickup_address: string;
  dropoff_address: string;
  pickup_lat: number;
  pickup_lng: number;
  dropoff_lat: number;
  dropoff_lng: number;
  weight: number;
  volume: number;
  cargo_type: number;
  description: string;
};

/** Driver location ping from GET /api/drivers/nearby/ */
export type NearbyDriverLocation = {
  id: number;
  driver: number;
  location: string;
  heading: number;
  speed: number;
  is_online: boolean;
  last_updated: string;
};

export type Shipment = {
  id: number;
  customer: number;
  pickup_address: string;
  dropoff_address: string;
  pickup_latitude: number | string;
  pickup_longitude: number | string;
  dropoff_latitude: number | string;
  dropoff_longitude: number | string;
  weight: number;
  volume: number;
  cargo_type: number;
  description: string;
  status: string;
  estimated_price: string | null;
  final_price: string | null;
  assigned_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  created_at: string;
};
