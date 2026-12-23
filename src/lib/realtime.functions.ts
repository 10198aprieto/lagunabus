import { createServerFn } from "@tanstack/react-start";
import { readRealtime } from "./realtime.server";

export const getRealtime = createServerFn({ method: "GET" }).handler(async () => readRealtime());
