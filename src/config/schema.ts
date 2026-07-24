// Copyright (c) 2026 China Academy of Information and Communications Technology
//
// Initial author: JINLIANG XU
// Email: xujinliang@caict.ac.cn

import { z } from "zod";

const endpointSchema = z.string().url().optional();

export const nodeAdmissionConfigSchema = z.object({
  profile: z.enum(["self-check", "reference", "formal"]).default("self-check"),
  subjectName: z.string().min(1).optional(),
  protocolVersion: z.string().min(1).default("v1-alpha"),
  resourceNamespace: z.string().min(1).default("fixture"),
  node: z.object({
    id: z.string().min(1),
    did: z.string().min(1).optional(),
    role: z.enum(["registrar", "discovery"]),
    baseUrl: endpointSchema,
    endpoints: z
      .object({
        health: endpointSchema,
        registrar: endpointSchema,
        discovery: endpointSchema,
        rootBulletin: endpointSchema,
        trustIndexer: endpointSchema,
      })
      .default({}),
    expectedAuthorizedDomains: z.array(z.string()).default([]),
    expectedLifecycleState: z.enum(["active", "suspended", "revoked"]).default("active"),
  }),
  execution: z
    .object({
      allowNetwork: z.boolean().default(false),
      timeoutMs: z.number().int().positive().max(120_000).default(10_000),
      redactHeaders: z.array(z.string()).default(["authorization", "cookie", "set-cookie", "x-api-key"]),
    })
    .default({}),
  report: z
    .object({
      includeEvidence: z.boolean().default(true),
    })
    .default({}),
});

export type NodeAdmissionConfig = z.infer<typeof nodeAdmissionConfigSchema>;

