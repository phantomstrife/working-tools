import type { NextRequest, NextResponse } from 'next/server';

export type Read_Bearer_Token = (request: NextRequest) => string;
export type Cors_Preflight = () => NextResponse;
export type Cors_Json = (body: unknown, status?: number) => NextResponse;
export type Resolve_Error_Status = (message: string) => number;
