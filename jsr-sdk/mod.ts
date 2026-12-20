// @ts-types="./types.d.ts"
import { OpiCalc as RuntimeClient, OpiCalcError as RuntimeError, DEFAULT_BASE_URL as runtimeBase } from "./internal.js";
import type { OpiCalc as ClientType, OpiCalcError as ErrorType } from "./types.d.ts";

export const DEFAULT_BASE_URL: string = runtimeBase;
export const OpiCalc: typeof ClientType = RuntimeClient as typeof ClientType;
export type OpiCalc = ClientType;
export const OpiCalcError: typeof ErrorType = RuntimeError as typeof ErrorType;
export type OpiCalcError = ErrorType;
export type { OpiCalcOptions, ResponseMeta } from "./types.d.ts";
