# Agent Note: Subagent tool names reserve before provider registration

Status: implemented

English | [中文](2026-08-17-subagent-tool-name-reservation.zh.md)

## Problem

Two `dsh-tool-subagent` instances can wait for the same missing provider with the same `toolName`. Neither registers a tool until the provider appears. The provider-added listeners then compete to register that name; the second error escapes the event listener, so `SubagentRuntime.registerProvider()` unwinds the provider it just published.

## Decision

`dsh-tool-subagent` reserves every configured `toolName` while its plugin fiber is live. Reservations are keyed by the Cordis application root and released by the fiber's `ctx.effect()` cleanup. A duplicate therefore rejects the second plugin before it can observe a provider event. Provider removal still disposes only the concrete tool registration, so the surviving fiber remounts its reserved name when that provider returns.

## Alternatives considered

**Catch duplicate registration from the provider-added listener.** This would leave a loaded plugin silently absent from the model while accepting an invalid composition, and provider lifecycle listeners would still depend on registration order.

**Change `SubagentRuntime.registerProvider()` to isolate listener failures.** Provider-added listeners intentionally participate in fail-loud registration. Altering that shared lifecycle rule would hide other invalid provider-dependent compositions and would not identify the duplicate tool configuration.

**Require providers to load before tool plugins.** Sibling plugin order is intentionally unconstrained, and delayed providers remain a supported lifecycle path.

## Consequences

Every live `dsh-tool-subagent` instance has a distinct model-facing name regardless of provider availability. Disposing a plugin releases its reservation, so reloading the same name remains supported. Invalid configurations fail during plugin loading instead of during a later provider registration.

## Testing

`tool-subagent.spec.ts` loads two waiting one-shot instances with one name, asserts the second load fails, then registers the provider and verifies the first tool mounts and delegates successfully.
