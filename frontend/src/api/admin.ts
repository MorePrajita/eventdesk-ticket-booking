import type {
  AdminBookingRosterRow,
  AdminOverviewResponse,
} from "../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

function extractError(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }
  return fallback;
}

export async function fetchAdminOverview(
  token: string
): Promise<AdminOverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/api/admin/overview`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(extractError(data, "Failed to load admin analytics"));
  }
  return data as AdminOverviewResponse;
}

export async function fetchAdminBookings(
  token: string
): Promise<AdminBookingRosterRow[]> {
  const response = await fetch(`${API_BASE_URL}/api/admin/bookings`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(extractError(data, "Failed to load all bookings"));
  }
  return Array.isArray(data) ? (data as AdminBookingRosterRow[]) : [];
}