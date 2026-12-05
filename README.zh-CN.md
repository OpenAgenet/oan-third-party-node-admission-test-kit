<!-- Copyright (c) 2026 OpenAgenet contributors -->
<!--
Initial author: JINLIANG XU
Email: jlxufly@gmail.com
-->

# OAN第三方节点接入测试套件

[English](README.md) | [简体中文](README.zh-CN.md)

`oan-third-party-node-admission-test-kit`是面向OAN注册节点、发现节点和第三方VC颁发节点的可复现一致性测试包。它组合离线固定夹具、黑盒节点检查、VP接入用例和二元PASS/FAIL报告，可由独立测试机构重复执行。

测试套件明确区分三个常被混淆的问题：测试实现本身是否确定，已部署节点是否符合技术规则，以及治理是否批准该节点加入某一OAN网络。本仓为前两个问题提供证据，最终接入决定仍由网络治理和根节点作出。

固定夹具允许审查人员在没有生产私钥、实时区块链或私有节点权限的情况下复现协议结论。可选黑盒配置再把同一套规则应用到指定HTTP端点，并以受信任测试适配器产生的证据为准，而不是接受被测节点自报的成功字段。

该包面向节点实现者、独立测试机构、网络运营方、安全审查人员和发布工程师，可以作为库、CLI、夹具包、正式检查项集合或OAN兄弟仓开发门禁使用。

包名：`@openagenet/oan-third-party-node-admission-test-kit`。

## 当前能力

- 注册、发现和第三方VC颁发节点一致性规则；
- 治理绑定的角色、主体、端点和授权范围校验；
- 授权域语法、层级、覆盖和数量规则；
- DID文档、资源包、VC、VP和状态绑定；
- 节点接入挑战及VP核验；
- Ed25519、SM2和ML-DSA-44正向与负向夹具；
- VC颁发节点操作隔离和历史凭证有效性检查；
- 无需生产私钥的确定性离线评测；
- 敏感证据脱敏及JSON/Markdown报告；
- 覆盖协议、节点、身份组件、索引器和端到端演示的兄弟仓门禁。

注册节点规则检查节点身份、根授权、注册授权域、资源注册包、控制方绑定、VC颁发、状态和操作隔离。发现节点规则检查索引授权域、同步输入、查询与可见性规则、被拒材料，以及治理事实与搜索结果之间的边界。

第三方VC颁发节点规则增加独立颁发方角色、治理绑定的`authorizedCredentialTypes`、端点和主体绑定、历史凭证独立有效性、离线行为，并阻止颁发方使用其不具备的注册或发现权限。

VP接入用例覆盖挑战新鲜度、持有方与验证方绑定、授权VC类型和范围、DID验证方法、VP密码套件、请求摘要、防重放、过期、治理状态和最小声明投影，并为Ed25519、SM2和ML-DSA-44提供正向与负向夹具。

固定评测引擎检查来源、确定性生成、授权域分类、Schema与签名形态、预期错误码、脱敏、重复执行和报告结构。负向夹具只有在以预期原因检测到预期无效条件时才算通过。

兄弟仓门禁构建并测试实际Rust协议和节点服务、TypeScript SDK与身份运行时、网关、边车、信任索引器及端到端演示契约。PostgreSQL多副本、容量、滚动升级和生产Canary等环境证据可以附加到更大评估中，但不会被离线包虚构为已通过。

固定V1-alpha包用于验证公开规则，不需要实时区块链或生产OAN网络。测试通过不自动产生节点授权，正式接入仍由OAN治理和运营流程决定。

## 包含内容

- `src/`：TypeScript CLI与可复用库；
- `fixtures/v1-alpha/`：固定正向和负向夹具；
- `tests/requirements/`：正式检查项；
- `scripts/`：评测和报告脚本；
- `data/`：授权域分类数据；
- `EVALUATION_PACKAGE.md`：评测包说明。

`dist/`和`reports/`为本地生成内容，不作为源码提交。

## 快速开始

要求Node.js 20或更高版本。固定夹具评测无需OAN节点、私钥或网络访问。

```powershell
npm install
npm run evaluation:check
```

完整流程包含：

```powershell
npm test
npm run test:fixtures
npm run test:requirements
npm run fixture:evaluate
npm run evaluation:repeat
npm run requirements:check
npm run build
```

执行单个检查项：

```powershell
npm run evaluation:check -- REQ-2.2.2-04
```

跨兄弟仓的节点接入门禁：

```powershell
npm run test:step4:local
```

## 授权域规则

- `['*']`表示全部授权域，并且必须单独使用；
- 空数组表示不具备任何授权；
- 父域覆盖子域，子域不覆盖父域或兄弟域；
- 具体域列表最多116项；
- 未知、重复、大写、带多余空格或混合通配符的值会被拒绝。

## 报告

所有执行用例都产生PASS或FAIL。负向夹具只有在检测到预期错误并记录对应原因码时才算通过。报告写入本地`reports/`目录。

## 许可证

本项目采用`AGPL-3.0`许可证。
