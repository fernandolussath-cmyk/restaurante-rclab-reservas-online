import { queryOptions } from "@tanstack/react-query";
import { getAnnouncements, getEvents, getMenuItems } from "./sheets.functions";

export const menuQueryOptions = queryOptions({
  queryKey: ["menu"],
  queryFn: () => getMenuItems(),
  staleTime: 60_000,
});

export const eventsQueryOptions = queryOptions({
  queryKey: ["events"],
  queryFn: () => getEvents(),
  staleTime: 60_000,
});

export const announcementsQueryOptions = queryOptions({
  queryKey: ["announcements"],
  queryFn: () => getAnnouncements(),
  staleTime: 60_000,
});