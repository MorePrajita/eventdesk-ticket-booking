import type { EventItem } from "../types/api";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export interface CreateEventPayload {
  title: string;
  description: string;
  venue: string;
  date: string;
  price: number;
  totalSeats: number;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function extractErrorMessage(data: unknown, fallback: string): string {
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

export async function fetchEvents(): Promise<EventItem[]> {
  const response = await fetch(`${API_BASE_URL}/api/events`);
  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, "Failed to load events"));
  }

  return Array.isArray(data) ? (data as EventItem[]) : [];
}

export async function fetchEventById(id: string): Promise<EventItem> {
  const response = await fetch(
    `${API_BASE_URL}/api/events/${encodeURIComponent(id)}`
  );
  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(extractErrorMessage(data, "Event not found"));
  }

  return data as EventItem;
}

export async function createEvent(
  token: string,
  payload: CreateEventPayload
): Promise<EventItem> {
  const response = await fetch(`${API_BASE_URL}/api/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(extractErrorMessage(data, "Failed to create event"));
  }

  return data as EventItem;
}