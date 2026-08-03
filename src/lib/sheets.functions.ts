import { createServerFn } from "@tanstack/react-start";
import type { MenuItem, EventItem, Announcement, RecreationItem } from "./sheets-types";

export const getMenuItems = createServerFn({ method: "GET" }).handler(async (): Promise<MenuItem[]> => {
  const { fetchMenuItems } = await import("./sheets.server");
  return fetchMenuItems();
});

export const getEvents = createServerFn({ method: "GET" }).handler(async (): Promise<EventItem[]> => {
  const { fetchEvents } = await import("./sheets.server");
  return fetchEvents();
});

export const getAnnouncements = createServerFn({ method: "GET" }).handler(async (): Promise<Announcement[]> => {
  const { fetchAnnouncements } = await import("./sheets.server");
  return fetchAnnouncements();
});

export const getRecreation = createServerFn({ method: "GET" }).handler(async (): Promise<RecreationItem[]> => {
  const { fetchRecreation } = await import("./sheets.server");
  return fetchRecreation();
});
