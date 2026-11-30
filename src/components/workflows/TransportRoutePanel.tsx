"use client";

import { useSearchParams } from "next/navigation";
import { areaById } from "@/lib/transport";
import { RouteDirector } from "./RouteDirector";

export function TransportRoutePanel() {
  const searchParams = useSearchParams();
  const requestedTo = searchParams.get("to") ?? "";
  const defaultTo = areaById(requestedTo) ? requestedTo : "";
  return <RouteDirector defaultTo={defaultTo} />;
}