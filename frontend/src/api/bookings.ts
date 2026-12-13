import type { BookingItem } from "../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

function authHeaders(token: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

export async function fetchMyBookings(token: string): Promise<BookingItem[]> {
  const response = await fetch(`${API_BASE_URL}/api/bookings/me`, {
    headers: authHeaders(token),
  });

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Failed to load your bookings";
    throw new Error(message);
  }

  return Array.isArray(data) ? (data as BookingItem[]) : [];
}

export async function createBooking(
  token: string,
  eventId: string,
  quantity: number
): Promise<BookingItem> {
  const response = await fetch(`${API_BASE_URL}/api/bookings`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ eventId, quantity }),
  });

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Could not complete your booking";
    throw new Error(message);
  }

  return data as BookingItem;
}

export async function cancelBooking(
  token: string,
  bookingId: string
): Promise<BookingItem> {
  const response = await fetch(
    `${API_BASE_URL}/api/bookings/${bookingId}/cancel`,
    {
      method: "PATCH",
      headers: authHeaders(token),
    }
  );

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Failed to cancel booking";
    throw new Error(message);
  }

  return data as BookingItem;
}