/**
 * Shared API contracts. These types mirror the backend DTOs exactly
 * (see backend/spring-api .../dto). Change both sides in the same commit.
 */

export type Locale = "en" | "hi" | "bho";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type DivisionCode = "AGRO" | "MACHINERY" | "ENGINEERING" | "TRADE" | "INFRA";

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface ApiProblem {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string>;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresInSeconds: number;
  user: AuthUser;
}

export interface MachineSummary {
  id: string;
  name: string;
  division: DivisionCode;
  brand: string | null;
  model: string | null;
  horsepower: number | null;
  description: string | null;
  rentalRate: string | null;
  rateUnit: string | null;
  operatorIncluded: boolean | null;
  dieselIncluded: boolean | null;
  availability: "AVAILABLE" | "BOOKED" | "MAINTENANCE" | "INACTIVE";
  featured: boolean;
  bookingEnabled: boolean;
  imageUrl: string | null;
}

export interface BookingSummary {
  id: string;
  reference: string;
  customerName: string;
  phone: string;
  village: string | null;
  serviceCategory: DivisionCode | null;
  machineOrService: string | null;
  preferredDate: string | null;
  landArea: string | null;
  serviceLocation: string | null;
  instructions: string | null;
  status: BookingStatus;
  createdAt: string;
}

export interface BookingStatusChange {
  fromStatus: BookingStatus | null;
  toStatus: BookingStatus;
  note: string | null;
  changedAt: string;
  changedBy: string | null;
}

export interface CreateBookingRequest {
  customerName: string;
  phone: string;
  village?: string;
  serviceCategory?: DivisionCode;
  machineOrService?: string;
  preferredDate?: string;
  landArea?: string;
  serviceLocation?: string;
  instructions?: string;
  consent: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
}

export interface DashboardSummary {
  pendingBookings: number;
  totalBookings: number;
  activeMachines: number;
  totalMachines: number;
  publishedPages: number;
  totalPages: number;
  recentBookings: BookingSummary[];
  generatedAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  descriptor: string;
  location: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
}
