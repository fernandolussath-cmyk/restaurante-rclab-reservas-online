import { queryOptions } from "@tanstack/react-query";
import { getAnnouncements, getEvents, getMenuItems, getRecreation } from "./sheets.functions";

export const menuQueryOptions = queryOptions({
  queryKey: ["menu"],
  queryFn: () => getMenuItems(),
  staleTime: 0,
  refetchInterval: 60_000,
  refetchOnWindowFocus: true,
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

export const recreationQueryOptions = queryOptions({
  queryKey: ["recreation"],
  queryFn: () => getRecreation(),
  staleTime: 60_000,
});