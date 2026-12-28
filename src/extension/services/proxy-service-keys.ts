import type { ProxyServiceKey } from "@webext-core/proxy-service";
import type { BackgroundService } from "./BackgroundService.ts";
import type { SourceService } from "./SourceService.ts";

export const SOURCE_SERVICE_KEY = "source-service" as ProxyServiceKey<SourceService>;
export const BACKGROUND_SERVICE_KEY = "background-service" as ProxyServiceKey<BackgroundService>;
