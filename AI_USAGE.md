# AI Development Token Usage & Cost Log

Informational record of AI-assisted development token consumption and API-equivalent cost estimates for building **MIATA RUN** (through **December 28, 2026**).

> **Note:** Cost figures below reflect **standard Gemini Developer API / Vertex AI Global pay-as-you-go rates** for comparison. On subscription plans (such as Google AI Pro/Ultra or Gemini for business Team Standard/Premium), usage draws from included plan quota rather than per-token API billing.

## Summary (Game Development Sessions)

Across **4 development sessions** (plus **14 spawned browser/helper subagents**):

| Metric | Value |
| :--- | ---: |
| **Total Model Calls** | 1,388 |
| **Uncached Input Tokens** | 12,925,244 (~12.93M) |
| **Cache Read Tokens (reused context)** | 254,089,465 (~254.09M · 94.6% hit rate) |
| **Output Tokens (incl. thinking)** | 1,597,168 (~1.60M) |
| **Total Tokens Processed** | **268,611,877 (~268.61M)** |
| **API-Equivalent Cost (with caching)** | **$91.96** |
| **API-Equivalent Cost (without caching)** | \$792.08 *(caching saved \$700.12 / 88.4%)* |

## Breakdown by Development Session

| Session Scope | Subagents | Calls | Uncached Input | Cache Read | Output | Total Tokens | Est. API Cost |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Backlog Triage, Audio, Stages & Feature Sprints | 2 | 573 | 6,125,561 | 117,847,602 | 716,270 | 124,689,433 | **$42.12** |
| Initial Game Build, Garage & Core Features | 2 | 436 | 4,204,126 | 88,409,159 | 578,968 | 93,192,253 | **$31.96** |
| Classic Outrun Ferrari, F1 Countdown & Steering Fix | 7 | 227 | 1,574,802 | 31,166,506 | 184,102 | 32,925,410 | **$11.15** |
| UI/UX Polish & Points Pop-Up Bug Fix | 3 | 152 | 1,020,755 | 16,666,198 | 117,828 | 17,804,781 | **$6.73** |
| **Total** | **14** | **1,388** | **12,925,244** | **254,089,465** | **1,597,168** | **268,611,877** | **$91.96** |

## Breakdown by Model Tier

Standard Global API rates used (per 1M tokens; Gemini 4 context caching grants a 95% read discount):
- **Gemini 4 Neon:** \$3.00 input · \$0.15 cache read · \$15.00 output (incl. thinking)
- **Gemini 4 Hydrogen / Gemini Helium:** \$1.50 input · \$0.075 cache read · \$7.50 output

| Model Tier | Calls | Uncached Input | Cache Read | Output | Est. API Cost | Share |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Gemini 4 Neon** *(primary coding/planning)* | 995 | $29.04 | $35.35 | $18.21 | **$82.61** | 89.8% |
| **Gemini 4 Hydrogen** *(subagents / browser QA)* | 374 | $3.51 | $1.06 | $2.49 | **$7.06** | 7.7% |
| **Gemini Helium** | 16 | $1.34 | $0.20 | $0.28 | **$1.83** | 2.0% |
| **Unlabeled** *(3 calls, est. at Neon)* | 3 | $0.03 | $0.23 | $0.20 | **$0.46** | 0.5% |
| **Total** | **1,388** | **$33.92** | **$36.85** | **$21.18** | **$91.96** | **100%** |

## Notes & Optimization Observations
- **Prompt caching did the heavy lifting:** Context caching reduced API-equivalent spend from \$792.08 down to \$91.96 (an **88.4%** reduction).
- **Cost distribution:** Cache reads accounted for **40.1%** (\$36.85), fresh uncached input **36.9%** (\$33.92), and output/thinking tokens **23.0%** (\$21.18).
- **Context length impact:** Two long-running multi-feature threads accounted for ~80% of total token spend because each turn re-reads prior context. Starting a fresh conversation per feature/ticket or compacting long threads (`/compact`) significantly lowers cumulative token usage.
- **Upcoming API pricing note (Jan 12, 2027):** Direct Gemini 4 API billing introduces a 1.25× base-input cache-write rate, which would add roughly \$2.50–\$3.00 to a workload of this size; regional (non-global) Vertex AI endpoints are ~10% higher.
