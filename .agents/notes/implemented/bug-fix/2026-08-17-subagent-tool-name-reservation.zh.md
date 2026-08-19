# Agent Note: Subagent 工具名称在提供方注册前预留

Status: implemented

[English](2026-08-17-subagent-tool-name-reservation.md) | 中文

## 问题

两个 `dsh-tool-subagent` 实例可以使用相同的 `toolName` 等待同一个缺失的提供方。在提供方出现之前，二者都不会注册工具。提供方随后触发 added 监听器，两个实例竞争注册该名称；第二个错误会从事件监听器逸出，使 `SubagentRuntime.registerProvider()` 回滚刚刚发布的提供方。

## 决策

`dsh-tool-subagent` 会在其插件 fiber 存活期间预留每个配置的 `toolName`。预留按 Cordis 应用 root 归属，并由 fiber 的 `ctx.effect()` 清理释放。因此，重复名称会在第二个插件加载时被拒绝，无法观察到提供方事件。提供方移除仍只 dispose 实际工具注册，因此存活的 fiber 会在该提供方返回时重新挂载已预留的名称。

## 考虑过的替代方案

**在 provider-added 监听器中捕获重复注册。** 这会接受无效组合，却让已加载插件对模型静默缺失；提供方生命周期监听器仍会依赖注册顺序。

**修改 `SubagentRuntime.registerProvider()` 以隔离监听器错误。** provider-added 监听器有意参与遇错即失败的注册。改变这个共享生命周期规则会隐藏其他无效的提供方依赖组合，也不会识别重复工具配置。

**要求提供方先于工具插件加载。** 同级插件顺序有意不受约束，延迟提供方仍是受支持的生命周期路径。

## 后果

每个存活的 `dsh-tool-subagent` 实例都有不同的面向模型名称，无论其提供方是否已可用。dispose 插件会释放预留，因此仍支持以同一名称重新加载。无效配置会在插件加载期间失败，而不在之后的提供方注册期间失败。

## 测试

`tool-subagent.spec.ts` 加载两个等待中的一次性实例并使用同一名称，断言第二次加载失败；随后注册提供方，并验证第一个工具成功挂载和委派。
