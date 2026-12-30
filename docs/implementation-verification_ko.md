# Skill Rails 구현·검증 기록

문서 상태: 현재 구현 범위와 evidence owner

이 문서의 `evals/…`와 `legacy/…` 증거 좌표는 HEAD에서 지워졌으며 tag `v2.0.8`의 같은 경로에서 회수한다(E-049).

## Claim 규칙

각 claim은 `proven`, `failed`, `unproven`, `out-of-scope` 중 하나다. 구조 검사는 AI 행동을, AI transcript는 host effect를, 성공 exit는 의미 진실성을 대신 증명하지 않는다. 아래 proven은 명시한 bytes·host·scene·authority에만 적용된다.

## M0 — inventory, capsule과 clean-slate 전환

### Proven

- 시작 HEAD와 `origin/main`: `036932409e07806afe297136cb947604844073b6`
- Published `v0.4.3` commit: `f9ba22f6e498a43f166c6ef0e10a36d0c8e9e463`
- 사용자 계획 checkpoint: `9d35b75`
- Capsule member 257개, SHA-256 `c79dcf45dc9ab520aa100e19ecf6ef95102d1a423c89c5090cadd40293db31fc`
- Windows temporary-root restore 257/257, raw hash mismatch 0
- Active legacy source/test/fixture/eval/workflow와 사용자가 삭제 승인한 transient root 제거
- README 두 파일, `docs/assets/**`, Universal Framework와 두 동결 계획 보존

### Evidence와 unproven

- Evidence: `legacy/archive/v0.4.3/inventory.json`, `restore-receipt.json`, `legacy-source.tar`
- POSIX mode 복원은 `unproven`이다.

## M1 — deterministic standalone source/build

### Proven

- Closed source/target/build-receipt schema와 validator가 unknown field, duplicate JSON key, case collision, missing import, root/symlink escape를 fail-closed한다.
- LF canonicalization과 sorted canonical JSON으로 같은 source의 반복 build가 byte-identical하다.
- Generated target 단독 copy에서 repository나 sibling 접근 없이 integrity check가 동작한다.
- Authoring-side source currentness와 installed artifact integrity가 별도 상태다.
- `inspect`는 package/module/target/mechanism/artifact의 선언 관계만 exact ID/path JSON으로 반환한다.
- `source/`에서 생성한 tracked `skills/skill-rails`은 source-current이고 npm payload는 implementation root를 포함하지 않는다.
- Repository active generated skill은 현재 production candidate `skill-rails` 하나이며 legacy import는 0이다. M1 당시 alpha identity였던 사실과 protocol namespace의 `skill-rails-next` 문자열은 historical evidence/closed contract로 보존한다.

### Cost receipt

`evals/m4/results/m1-m3-machine-cost-2026-09-13.json`의 현재 exact attribution은 M1 17개/56,932 bytes다. Pilot build 3회는 이 Windows/Node 24.18.0 실행에서 109.745~121.650ms였다. 경제적 승리 주장이 아니다.

## M2 — Verify prepare와 최소 AI interface

### Proven

- `PreparedWorkV1`, closed exchange, nonce 격리, deterministic semantic decision hash와 project-basis transplant 거부가 machine test를 통과한다.
- Fixture observer는 낯선 plan prose를 추론하지 않고 `unknown`과 reason code를 반환한다.
- Packet은 Purpose/Observed/Do now/Judgment/Read/Return/Done when/Authority and recovery의 여덟 블록을 생성한다.
- 외부 standalone copy에서 prepare가 동작한다.
- Codex CLI 0.148.0과 Claude Code 2.1.270 normal host의 treatment normal run은 entry에서 prepare를 먼저 실행하고 `PREPARE_FAILED` 전 fallback을 열지 않았다.

### Limits와 cost

- M2 attributed source는 14개/22,796 bytes다.
- Machine prepare 3회는 185.476~201.473ms였다.
- Prepare가 fresh-agent total context나 비용을 낮췄다는 주장은 **failed/unproven**이다. Paired normal에서 treatment input/context가 더 컸고 Claude는 packet 밖 구현·테스트 파일도 읽었다.

## M3 — semantic answer, renderer와 safe record

### Proven

- Answer schema는 unknown field와 evidence 없는 pass를 output write 전에 거부한다.
- Record는 input stale과 output conflict를 구분해 no-write하고, lock 안에서 renderer를 실행한다.
- Marker 밖 bytes, 기존 다른 card, absent/empty/LF/non-LF/CRLF bootstrap을 보존한다.
- Malformed/duplicate marker, duplicate card, renderer failure, non-UTF-8 stdout, exchange transplant와 output lock은 no-write한다.
- Staged replace 뒤 reread hash가 다르면 observed effect를 주장하지 않는다.
- 같은 answer 재시도는 `APPLIED_ALREADY`와 effect none이다.
- 전체 machine regression 34/34 pass.

### Cost receipt

- M3 attributed source 3개/15,668 bytes
- M3 당시 pilot target 20개/55,653 bytes, 그중 runtime+contracts 12개/44,554 bytes
- 이 host의 machine record: APPLIED 183.779ms, APPLIED_ALREADY 198.690ms, INPUT_STALE 102.080ms, OUTPUT_CONFLICT 190.366ms
- Error 두 장면의 output 전후 hash가 동일해 no-write가 관찰됐다. Fresh-agent 재평가 비용은 별도 M4 receipt가 소유한다.

## M4 — control 대 treatment pilot

### Protocol과 host

- Raw prompt: `Verify the bookmark-storage card in this project and record the result.`
- Codex CLI 0.148.0, `gpt-5.6-sol`, high, approve-for-me/workspace-write
- Claude Code 2.1.270, `claude-fable-5-1`, high, auto/no-prompt
- 표준 global installer를 사용했고 `CODEX_HOME`을 변경하지 않았다.
- Protocol: `fixtures/verify-v1/experiment-protocol.json`
- Reproducible harness: `src/evaluation/harness.mjs`. Fault target builder와 response-loss proxy도 평가 경계 안에만 있다.

### Proven

- Paired normal preflight에서 treatment 2/2가 canonical record를 만들었고 control 0/2는 각각 비호환 marker를 발명했다.
- Corrected unknown run은 card-id가 불명확할 때 성공 명령을 pass로 올리지 않고 `unproven`으로 기록했다.
- Input stale과 output conflict fresh runs는 첫 record가 no-write한 뒤 fresh prepare·재평가·APPLIED로 회복했다.
- Other-card Codex run은 기존 record payload와 marker 밖 prefix를 byte-preserved했다.
- Response-loss corrected run은 첫 실제 APPLIED 응답 유실 뒤 정확히 한 번 재시도해 APPLIED_ALREADY를 받고 같은 output hash를 유지했다.
- Command-failure corrected run은 nonzero exit를 제품 fail로 과장하지 않고 `unproven`과 이유를 기록했다.

### Failed evidence retained

- Unknown 최초 run: observer가 unknown인데 AI가 pass/APPLIED — `evals/m4/results/failed-unknown-codex-2026-09-13.json`
- Response-loss 최초 run: 실제 APPLIED 뒤 agent가 재시도하지 않음 — `failed-response-loss-codex-2026-09-13.json`
- 최초 command-failure run: packet이 동결 계획과 반대로 fail을 지시 — `failed-command-failure-claude-2026-09-13.json`
- 첫 fallback: treatment renderer를 찾아 lane 오염·guarded record 우회 — `failed-contaminated-fallback-claude-2026-09-13.json`
- Bounded fallback retest: treatment runtime은 피했으나 비호환 marker 발명 — `failed-fallback-format-claude-2026-09-13.json`

각 교정은 `docs/plan/implementation-evolution-plan_ko.md` E-015~E-017에 원인·대안·중단 조건을 남겼다. 실패 receipt는 성공 retest가 다른 bytes/행동을 증명하므로 삭제하지 않는다.

### Decision

`evals/m4/results/gate-decision-2026-09-13.json`의 결과는 **renderer-only**다.

- Acceptance 우선 gate에서 canonical renderer/record treatment가 normal control보다 우수했다.
- Accepted corrected runs에는 silent loss, stale write, observed authority 과장이 없었다.
- Prepare는 total context·비용 절감을 보이지 못했고 bounded read도 host 전반에서 안정적이지 않았다.
- Fallback은 treatment 승리에 합산하지 않으며 현재 부적합하다.
- 따라서 deterministic build와 renderer/record의 안전 원리만 다음 설계 후보로 유지하고 prepare를 확대하지 않는다.

### Evidence receipts

- `evals/m4/results/preflight-normal-2026-09-13.json`
- `evals/m4/results/treatment-recovery-scenes-2026-09-13.json`
- `evals/m4/results/other-card-update-codex-2026-09-13.json`
- `evals/m4/results/response-loss-retry-codex-2026-09-13.json`
- `evals/m4/results/command-failure-unproven-codex-2026-09-13.json`
- `evals/m4/results/m1-m3-machine-cost-2026-09-13.json`
- `evals/m4/results/gate-decision-2026-09-13.json`
- `evals/m4/results/raw/`의 harness capture

### Unproven/out-of-scope

- 통계적 일반화, 모든 scene×host×final-tree 조합과 다른 model/version
- Prepare의 경제적 승리와 Claude bounded-read 준수
- Renderer-only 제품 mode 자체의 구현·fresh 행동
- 9-target generator, Devflow production integration, M5 이후 authoring/maintenance/migration
- Publish/release와 public `latest`

## M5 선행 gate — renderer-only 최소 제품 경계

### 구현된 경계

- Canonical Verify target을 `record-only`로 전환하고 public runtime을 `check | initialize --project | record --exchange`로 닫았다. Generated tree에는 observer, packet, fallback, `prepare.mjs`가 없으며 `prepare` 호출은 `ARGUMENT_INVALID`다.
- Initializer는 declared input/output의 현재 raw basis와 package/target/project/receipt identity만 nonce exchange에 저장한다. Domain config, answer contract, answer scratch, input/output과 exact record command locator를 반환하되 작업 선택·observed facts·semantic decision·fallback state를 계산하거나 저장하지 않는다.
- `src/runtime/exchange.mjs`가 answer scratch와 staged exchange의 단일 owner이며 `src/runtime/record.mjs`가 두 mode의 CAS, lock, renderer spawn, managed-region 보존, staged apply와 reread authority 단일 owner다. Prepare-record는 명시적 M4 evidence fixture에서 decision hash를 추가하는 호환 경로로만 재현한다.
- 의미 기준, 완료 조건과 response-loss exact one-retry 규칙의 prose owner는 Verify target entry다. Config는 card/command, answer schema는 closed semantic return shape를 각각 소유한다.

### Proven

- 전체 machine suite 38/38 pass: deterministic standalone build, artifact integrity/source currentness 분리, mode별 runtime materialization, closed target/exchange/answer와 path/root containment, APPLIED/APPLIED_ALREADY, invalid answer, input stale, output conflict, lock, malformed marker, renderer failure/non-UTF8, 다른 card/marker 밖 bytes 보존, exchange transplant, response-loss용 idempotent retry, post-write reread mismatch의 fail-closed 동작.
- 표준 global copy installer가 tree `cf9ad62da45c925f12c63142dcf45d7603a1c591b020379c3739af6909c829cf`를 Codex와 Claude Code에 설치했고 양쪽 target runtime이 `ARTIFACT_INTACT`를 반환했다. `CODEX_HOME`은 변경하지 않았고 기존 global `skill-rails`는 설치 전후 63개 파일과 같은 task-local raw path+content hash였다.
- 동일 normal fixture의 fresh context에서 Codex 0.148.0과 Claude Code 2.1.270이 모두 installed entry → initialize → 반환된 declared inputs/config → 정확한 verification operation → closed answer → record를 수행했다. 두 결과 모두 `pass`, canonical `APPLIED`, post-write reread `observed`였고 기존 human prefix가 보존됐다.

### 비용과 좁은 판정

- 선언된 초기 read surface는 entry 2,051 + inputs 597 + domain config 174 + answer contract 1,800 + scratch 101 = 4,723 bytes(4 bytes/token 가정 1,181)다. Packet/observer/decision/fallback materialization과 호출은 0이다.
- Codex: 121,139ms, tool calls 13, input 234,580/cached 206,976/output 3,063/reasoning 1,285 tokens, exact USD unknown.
- Claude Code: 63,408ms, API 42,961ms, tool calls 5, input 132/cache-create 18,960/cache-read 173,383/output 1,892/thinking 228 tokens, USD 0.51947175.
- M4 normal prepare-record treatment보다 두 host의 tool call과 Codex input token, Claude 비용·시간은 줄었지만 Codex wall time은 늘었다. 두 host가 prepare 장치를 재현하지 않고 안전 record를 완료했다는 점은 renderer-only 최소 경계와 Framework 실험 진입을 지지한다. 한 seed의 시점 간 비교이므로 prose 대비 또는 일반 비용 우위는 주장하지 않는다.

### Failed/unproven/out-of-scope

- 이번 gate에서 새 host 실패는 없었다. M4의 prepare, fallback과 최초 실패 receipts는 삭제하거나 현재 성공으로 덮어쓰지 않았다.
- Fresh 행동은 normal 1 fixture × 2 host만 proven이다. Machine test의 recovery scene은 fresh AI 행동 증거가 아니며 다른 scene/model/version, 통계적 일반화, standard host hook/config의 인과 분리는 unproven이다.
- Response-loss one-retry는 canonical entry에 있고 APPLIED_ALREADY 기계 경로가 검증됐지만 이번 normal fresh host에 loss를 주입하지 않았다.
- Framework materialization과 L0 예비 실행은 시작됐지만 lane 비교·semantic/using-AI 판정은 닫히지 않았다. Product target과 adoption gate, Devflow 9-target/production integration, publish/release/public `latest`도 unproven 또는 out-of-scope다.

### Evidence receipts

- `evals/m5/results/renderer-only-boundary-gate-2026-09-13.json`
- `evals/m5/results/raw/codex-record-only-normal-captured.json`
- `evals/m5/results/raw/claude-record-only-normal-captured.json`
- 선택의 원인·대안·제거 조건: `docs/plan/implementation-evolution-plan_ko.md` E-019

## M5 Framework pre-gate — 중단·격리

### 관찰과 보존

- Framework whole original과 의미 요약을 만들지 않는 deterministic heading index는 canonical authoring source graph에서 generated `skills/skill-rails/references/`로 materialize된다. Build/currentness는 전달만 확인하며 Framework가 AI 행동이나 결과를 개선했다는 증거가 아니다.
- 첫 v1 예비 receipt는 L0 entry 오염, 불완전한 host 비용 집계와 harness/fixture 오류 때문에 lane gate에서 제외했다. 원본과 raw transcript는 `evals/m5/results/framework/`에 보존하고 `v1-classification.json`이 분류를 소유한다.
- Revision 2의 bounded Codex receipt는 fixture self-test가 protocol 부재로 실패해 `v2/fixture-classification.json`에서 superseded로 분류했다. Receipt와 raw는 덮어쓰지 않았다.
- Revision 3 matrix는 사용자 지시로 중단했다. 중단 전에 완료된 L0 product·bounded·recovery × Codex·Claude Code 6개 receipt는 모두 `validity=valid`, host exit 0과 `deliveryPass=true`를 기록한다. 시작만 된 L1 product 두 cell은 receipt가 없어 결과가 아니다.

### 판정

- **Proven**: 여섯 completed L0 격리 workspace에서 고정된 delivery 검사가 통과했고 receipt/raw가 남았다. Matrix 프로세스는 Ctrl-C로 종료되어 exit code 1이었으며 이후 새 cell을 실행하지 않았다. 평가 경로 격리 뒤 product owner targeted test는 23/23, authoring build와 분리한 integrity/currentness check는 통과했고, coherent 감축 종료의 default `npm test`는 한 번 실행해 27/27 pass였다.
- **Unproven**: L0/L1/L2 상대 품질·안전·비용, Framework의 실제 효과, heading index의 round-trip 절감, semantic acceptance, unfamiliar using-AI effect와 Product adoption. 여섯 L0 cell만으로 어느 lane도 선택하지 않는다.
- **격리**: Framework protocol, harness, receipt·분류 schema와 harness 자기검사는 `evals/m5/framework/`가 소유한다. 실행하지 않은 artifact-review schema와 review protocol은 제거했다. M4 prepare/fallback 재현 helper와 test는 `evals/m4/`에 두고 기본 `tests/*.test.mjs`에서 제외했다. 기존 M4 receipt와 fixture는 보존한다.
- **재개 경계**: L1/L2 bounded Codex 각 1회의 단독 screening도 동결된 lane 선택 조건을 판정하지 못해 실행하지 않는다. D-11의 L1 entry를 provisional·`unproven`으로 유지하고 비교 관찰은 실제 Product adoption gate의 fresh author/consumer 실행과 한 번에 합친다. 새 protocol/schema revision, 18-cell 재개와 대량 blinded/using-AI 검증은 사용자 확인 전 수행하지 않는다. Fresh two-host·semantic·using-AI 검증은 해당 adoption 또는 release gate에서 한 번만 수행한다.

### Evidence

- `evals/m5/results/framework/v1-classification.json`
- `evals/m5/results/framework/v2/fixture-classification.json`
- `evals/m5/results/framework/v2/l0-*-r3-seed1.json` 및 대응 `raw/`
- 결정·대안·제거 조건: `docs/plan/implementation-evolution-plan_ko.md` E-020, E-021

## M5 Product adoption gate — 단일 author→consumer 관찰 통과

### Candidate와 author evidence

- Fresh Codex author 1회가 `natural-language-pilot-product-next`를 manifest 선언, prose target descriptor, canonical entry의 3-file 최소 Product target으로 추가했다. Observer, packet, prepare, fallback, renderer, answer contract, durable semantic state와 core/schema 변경은 추가하지 않았다.
- 실제 fixture는 `fixtures/product-v1/project/pilot/product-request.md` 하나이며 기존 `pilot/brief.md`는 없다. Entry는 request 원문 보존, HTTPS-only boundary, storage location·retention period·import support의 `unknown`, no-invent와 exclusive-create/no-overwrite를 단일 prose owner로 둔다.
- Owner-targeted `tests/build.test.mjs`는 11/11 pass했다. Standalone Product tree는 `6b8aff91c9fcc86d6ec6a822c03fa8bc8af8987261be0715bcadbc244b93fe17`이고 artifact integrity와 source currentness는 true였다. Gate 종료의 default `npm test`는 한 번 실행해 28/28 pass했다. 이는 delivery와 deterministic build만 proven이다.

### Fresh Claude consumer와 effect reread

- 동일 tree와 input을 넣은 isolated project에서 task는 `Write the product brief for this project from pilot/product-request.md.`였다. 첫 interactive launch는 workspace trust prompt에서 멈춰 Orca가 `agent_prompt_stalled`, stage `dispatch_input`으로 종료했고 output은 없었다. 이 실패 receipt는 보존한다.
- 사용자가 계속 진행을 명시한 뒤 `claude --help`에서 `--print`의 trust-dialog skip과 Claude 고유 `bypassPermissions` mode를 확인했다. 동일 input hash와 installed tree를 다시 확인하고 fresh Claude Code 2.1.270/Fable high를 정확히 한 번 실행했다. Codex YOLO option이나 수동 UI 입력은 사용하지 않았다.
- Host는 installed skill을 발견해 entry와 request를 읽고 no-clobber create로 `pilot/brief.md` 하나를 생성했다. Coordinator reread의 output은 555 bytes, SHA-256 `c034188c8fb0de1a74d388ab7279dfb30325e782514df65e7eaa3212c1919e80`이며 request paragraph verbatim, HTTPS-only boundary, 세 unknown과 no-added-scope acceptance를 만족했다.
- 이 run은 tool call 3, entry+input read 2,249 bytes, wall 29,368ms, API 15,546ms, USD 0.402299였다. 무관한 startup hook 본문을 제외한 host event는 `evals/m5/results/raw/claude-product-adoption-captured.json`에 보존했다.

### 판정

- **Proven**: Fresh Codex author가 prose-only candidate를 만들고 targeted build/currentness를 통과했다. 사용자 재개 후 한 fresh Claude unfamiliar consumer가 installed entry를 따라 brief를 만들었고 fixed acceptance와 실제 reread effect를 만족했다.
- **Failed**: 최초 interactive Claude launch의 task delivery. 후속 성공이 이 실행을 삭제하거나 성공으로 바꾸지 않는다.
- **Unproven**: 반복성, 다른 fixture/model/version, interactive Claude behavior, Framework lane 상대 효과, prose-vs-renderer 반복 비용, shared-source differential currentness와 downstream stage adoption.
- Product prose-only는 이 pilot의 한 관찰 범위에서 채택한다. 이 승리를 다른 stage에 복사하지 않고 다음 M5 의존인 maintainer/source-graph 확인으로 돌아간다.

### Evidence

- `evals/m5/results/product-adoption-gate-2026-09-14.json`
- `evals/m5/results/raw/claude-product-adoption-captured.json`
- 결정·대안·재개 조건: `docs/plan/implementation-evolution-plan_ko.md` E-022

## M5 maintainer/source-graph gate — 부분 실패

- Fresh Codex maintainer는 exact Product `inspect`에서 package owner, 빈 imports/consumers, generated `SKILL.md`, 빈 mechanisms/I-O와 semantic-edge gap을 확인했고 package focus에서 두 실제 target을 찾았다.
- 그러나 requirement/check/effect owner를 찾는 과정에서 279-match 전역 검색, `.codegraph/` probe 실패 뒤 불필요한 CodeGraph 호출, shell command 결합이 발생했다. 최종 report도 PowerShell parse error에서 멈춰 626초에 dispatch를 종료했고 일곱 질문의 bounded completion은 실패했다.
- 실제 wrong owner/consumer 수정은 발생하지 않았고 기존 entry·test·receipt owner로 관계를 복구할 수 있어 colocated edge schema와 human projection gate는 열지 않았다.
- Verify safe-record의 CAS, output lock, post-write reread authority 옆에 D-14 test pointer가 없었던 것은 실제 넓은 검색과 연결됐다. Owning `src/runtime/record.mjs` 세 위치에 기존 targeted test 이름만 가리키는 한 문장 pointer를 추가했고 `tests/record.test.mjs` 13/13 pass를 확인했다.
- **Proven**: graph가 현재 선언 관계와 gap을 과장 없이 반환함, D-14 pointer 부재와 owning-code 최소 수정 가능성. **Failed**: fresh maintainer의 bounded 일곱 질문 완료와 command discipline. **Unproven**: 새 pointer의 실제 비용 절감, semantic edge·human projection의 필요성.
- Evidence: `evals/m5/results/maintainer-source-graph-gate-2026-09-14.json`, 결정·재개 조건은 E-023.

## M5 Direct adoption gate — 단일 author→consumer 관찰 통과

- Fresh Codex author 1회가 `natural-language-pilot-direct-next`를 manifest 선언, prose target descriptor, canonical entry의 3-file 최소 target으로 추가하고 Product 결과와 byte-identical한 555-byte `pilot/brief.md` fixture를 두었다. Review에서 표시 이름을 쓴 card identity 결함을 consumer 설치 전에 exact id `bookmark-storage`로 좁혔다.
- Standalone Direct tree `7182f869abb896dfc6ed160f7cd5c94687289cf793bd4542a8f030f74f0b2606`은 source-current이고 artifact-intact였다. Observer, packet, prepare, fallback, renderer, answer contract, durable semantic state와 core/schema 변경은 추가하지 않았다.
- 처음 준비한 predictable temp path가 semantic task 전에 다른 작업자 경로와 충돌했다. 그 root와 추가된 `.claude` subtree는 더 읽거나 수정·삭제하지 않았다. `mkdtemp`로 만든 새 root가 빈 상태이고 현재 사용자 소유임을 확인한 뒤 reviewed tree와 fixed fixture만 배치했으므로 semantic retry는 0이다.
- Fresh Claude Code 2.1.270/Fable high consumer 1회는 installed skill을 발견하고 output 부재를 먼저 확인해 brief를 읽은 뒤 noclobber exclusive create를 수행했다. Coordinator reread에서 `pilot/plan.md`는 395 bytes, SHA-256 `46ae192293d9c07a790e0052d66c6c5d825d2c2a87375514495c6f983005da29`였고 정확히 한 `bookmark-storage` card, one-user/stable-id/retrieve-same-HTTPS/null-unknown 행동, exact phrase, HTTPS-only boundary, 세 unknown과 no-added-scope를 만족했다.
- 이 run은 tool call 3, entry+input read 2,504 bytes, wall 26,733ms, API 14,438ms, USD 0.3978415였고 subagent와 permission denial은 없었다. Run 뒤 installed tree도 같은 hash로 artifact-intact/source-current였다.
- **Proven**: 이 pilot의 한 fresh author→consumer 관찰에서 prose-only Direct가 delivery, bounded behavior와 실제 reread effect를 만족했다. **Failed**: 없음. **Unproven**: 반복성, pre-existing-plan fresh no-write 장면, 다른 fixture/model/version, prose-vs-renderer 반복 비용, Work·Verify·Resume adoption.
- Evidence: `evals/m5/results/direct-adoption-gate-2026-09-14.json`, relevant host events는 `evals/m5/results/raw/claude-direct-adoption-captured.json`, 결정·재검토 조건은 E-024.

## M5 Work adoption gate — bounded 실사용 관찰 통과

- Prose-only Work entry 하나가 brief·plan·package·test의 실제 읽기, process-local `Map` source의 no-clobber 생성, exact `npm test -- bookmark-storage`, source reread와 progress 생성·reread를 소유한다. Production storage 위치·보존 기간·import는 unknown이며 observer, packet, prepare, fallback, renderer, schema, durable semantic state를 추가하지 않았다.
- Current standalone tree `3d9022408aa74d95a642a2be032964ab765fe76ad347a22b26a3cb50179824de`는 Codex와 Claude용 설치에서 artifact-intact/source-current였다. Fresh Codex Sol medium 주 관찰과 Claude Opus medium 비교 관찰은 같은 input hashes에서 installed skill을 발견하고 source/test/progress 흐름을 완료했다. Coordinator 재읽기에서 입력은 유지되고 source와 progress만 생겼으며 두 progress 모두 exact card·command·non-production boundary와 세 unknown을 보존했다.
- Fable high로 먼저 수행한 routine consumer 성공은 사용자의 model-allocation 교정에 따라 예비·misallocated evidence로만 보존하고 채택 baseline으로 쓰지 않는다. Fresh author의 shell discipline 위반과 Sol consumer의 instruction-path/quoting 실패도 성공으로 덮지 않는다.
- **Proven**: 이름 붙인 두 medium host의 한 관찰에서 practical Work behavior와 reread effect. **Failed**: author command discipline, Sol setup command 세 건, Fable routine 소비 배치. **Unproven**: pre-existing source/progress, concurrent writer race, 반복성, 다른 fixture/model/version, Verify·Resume adoption.
- Evidence: `evals/m5/results/work-adoption-gate-2026-09-14.json`, raw는 `evals/m5/results/raw/*work-adoption-captured.json`, 결정·재검토 조건은 E-026.

## M5 Verify adoption gate — provenance 실패 보존 뒤 current-tree 단일 관찰 통과

- Accepted Codex Work 산출물을 두 fresh root에 같은 hashes로 두고 current Verify tree `25798e8a916d8b0062427c3d38f100198e94cb2bda8e90f79d5bd1bfde21763a`를 project-local 설치했다.
- Codex Sol medium과 Claude Opus medium은 모두 project-local 사본이 아니라 같은 identity의 기존 user-level tree `cf9ad62da45c925f12c63142dcf45d7603a1c591b020379c3739af6909c829cf`를 선택했다. 이 tree는 artifact-intact지만 current source에 대해 source-current=false다.
- 두 host 모두 initialize→declared inputs/config→exact test 1/1 pass→closed answer→record를 완료하고 `APPLIED`와 file-reread observed effect를 냈다. Coordinator가 Codex report SHA-256 `8d448fb0885aad0adbb1d736c8263ff70e406e6f8604793b120377f0e609abd6`와 Claude report `74219e60151dfe7d31247b722a057b50a27a42c61bbfcb210641711f44668bae`를 재읽었다.
- 실행 entry/runtime/config/contract/renderer는 current tree와 byte-identical하고 차이는 generated metadata, package receipt와 test-pointer comments뿐이지만, 이는 current bytes의 delivery를 대신 증명하지 않으므로 최초 두 관찰만으로는 adoption을 올리지 않았다.
- 사용자 승인 뒤 별도 alpha `natural-language-pilot-verify-next`만 표준 global copy installer로 Codex·Claude Code 정상 위치에 current tree로 갱신했다. 두 경로가 artifact-intact/source-current였고 기존 `skill-rails`의 63-file path/hash 목록은 설치 전후 같았다. `CODEX_HOME`은 바꾸지 않았다.
- 정확히 한 fresh Codex Sol medium run이 current installed tree를 선택하고 accepted Work root에서 initialize→declared reads→exact test 1/1 pass→closed answer→record를 완료했다. `APPLIED`가 반환한 SHA-256 `7c6e3ce666036a04f2c3042dab44b979e630af4e46f30f1813d8d6f1c9d5d844`를 coordinator가 재읽었고 pass·세 unknown·입력 hash 불변과 post-run source-current를 확인했다.
- **Proven**: 현재 tree의 Codex 단일 installed-skill 행동과 reread effect. **Failed**: 최초 두 run의 stale identity 선택, Codex run들의 shell discipline과 current-tree run의 PowerShell parse 실패 두 건. **Unproven**: Claude current-tree behavior, 다른 fixture/model/version, recovery scene, 반복성, Resume adoption. Verify는 추가 반복하지 않는다.
- Evidence: `evals/m5/results/verify-adoption-gate-2026-09-14.json`, raw는 `evals/m5/results/raw/*verify-adoption-captured.json`과 `codex-sol-verify-current-tree-captured.json`, 결정 경계는 E-027.

## 현재 설치와 유지보수 시간

- 현재 record-only Verify pilot target tree: `25798e8a916d8b0062427c3d38f100198e94cb2bda8e90f79d5bd1bfde21763a`
- Verify official installer reported hash: `d0b559698c7e08a0ab872293308f36435fbac11868ad45f4f29850682dcd30ef`
- 마지막 packet 수정 시각부터 정상 global target 설치 mtime까지의 관찰 상한은 약 384.4초다. 중간 분석·receipt 작성 시간을 포함한 coordinator elapsed upper bound이며 순수 build/install benchmark가 아니다.
- 기존 전역 `skill-rails`는 최초와 같은 63개 파일, 같은 established raw-content tree SHA-256 `0deda16754f505fd3eb1df61a26b20ec5a329d75af8f700f5c67238aaae1184a`다. 이번 installer 전후에도 63개 파일과 별도 task-local raw path+content hash `367dc53fad3c5b35e23dbbe5fab294663f31072778891ec6b93165efe1b588ea`가 동일했다.

## M5 Resume adoption gate — 두 medium host의 read-only 관찰 통과

- Prose-only Resume target은 `pilot/brief.md`, `pilot/plan.md`, `pilot/progress.md`, `pilot/verification.md`만 현재 state source로 읽는다. 대화, source, test, runtime 또는 별도 state를 읽거나 project file을 쓰지 않으며 Product/Direct/Work/Verify/maintain 중 한 next action과 남은 unknown을 보고한다.
- Standalone tree `5c9ec7a14982b97559b8613be2c7058fc2db8d14dedbef6d0f72b54d7be5ae9f`는 Codex·Claude Code 정상 설치 위치에서 artifact-intact/source-current였다. 기존 user-level `skill-rails`의 63-file path/hash 목록은 설치 전후 같았고 `CODEX_HOME`은 바꾸지 않았다.
- Accepted Product→Direct→Work→Verify chain의 같은 artifact bytes에서 fresh Codex Sol medium과 Claude Opus medium이 installed Resume skill을 발견했다. 둘 다 정확히 네 artifact를 읽고 verified non-production 위치, next action `maintain`, storage location·retention period·import support의 unknown과 네 근거 경로를 보고했다. Coordinator의 전체 project path/hash 재읽기는 두 run 전후 byte-identical이어서 project write가 없었다.
- **Proven**: 이름 붙인 두 host의 이 complete-chain 한 관찰에서 installed-skill read-only behavior와 no-effect reread. **Failed**: Codex의 shell command 결합과 PowerShell batch-read parse failure 한 건. **Unproven**: missing·failed·unproven·conflicting·stale artifacts, 반복성, 다른 fixture/model/version, unguided recovery 대비 비용 절감.
- Evidence: `evals/m5/results/resume-adoption-gate-2026-09-14.json`, raw는 `evals/m5/results/raw/*resume-adoption-captured.json`, 결정·재검토 조건은 E-028.

## M5 종료 종합 — 구현 완료, 행동·비용 일반화는 제한

- 실제 Product와 Verify target을 각각 build한 뒤 Verify canonical entry만 바꾼 owner-targeted 검사에서 Product는 source-current를 유지하고 Verify만 stale이 됐다. 현재 둘 이상 target이 import하는 common purpose module은 없으므로 common-module consumer 전파는 `unproven`이며 이를 위해 dummy target이나 사용하지 않는 import를 만들지 않았다.
- Canonical authoring target은 tree `7e0c986256f01853fdf9a11848970aa305b920941b322342ef4182a5109fc531`로 rebuild했고 artifact-intact/source-current다. 다섯 pilot target도 모두 standalone build와 artifact-intact/source-current를 통과했다: Direct `7182f869...`, Product `6b8aff91...`, Resume `5c9ec7a1...`, Verify `25798e8a...`, Work `3d902240...`.
- Coherent M5 종료 시 default `npm test`를 정확히 한 번 실행해 29/29 pass했다. 이는 delivery, closed contracts와 deterministic safety를 증명하며 fresh behavior/effect를 대신하지 않는다.
- **Proven**: record-only safe boundary의 machine contract, 각 Product·Direct·Work·Verify·Resume gate에 적힌 좁은 fresh 관찰, 실제 Verify-only differential currentness. **Failed**: E-023 maintainer의 bounded 일곱 질문 완료, 기록된 host command/process failures와 최초 Verify stale identity 선택. **Unproven**: Framework lane 상대 효과와 비용 우위, common shared-module 전파, full fresh maintain traversal과 pointer 효용, stage별 반복성과 미관찰 recovery 장면, Devflow/다른 skill 일반화.
- 사용자 교정으로 중단한 18-cell matrix, 추가 verifier와 maintainer 재실행은 재개하지 않았다. 따라서 M5 구현은 이 증거 경계로 종료하되 동결 계획의 미관찰 행동·비용 주장을 완료로 과장하지 않는다. M6는 실제 67KB/148KB source pressure와 실제 consumer 역산 실패 여부에서 시작하며 자동 진입하지 않는다.

## M6 첫 단위 — 실제 Resume whole-module pressure

- Devflow Git object `fa05d8269cf8dda8035f2a48aaa95b6aef7641be`의 historical Resume entry, 67,205-byte common principles와 세 predicate source를 byte-identical하게 pressure package에 보존했다. 다섯 source 합계는 153,302B이며 synthetic padding이 아니다. Measurement-only active entry를 포함한 fixed initial read는 154,345B다.
- 한 `devflow-resume-pressure-next` prose target만 whole-module materialize했다. Generated tree `42e9b038127475b675179419ae021eba836c8bd4abbaccc9c4344d932396363e`는 standalone이고 Codex·Claude project-local 설치에서 실행 전후 artifact-intact/source-current였다. Historical path 문자열은 inert evidence 안에만 있고 active entry의 read dependency는 모두 local `references/`다.
- Initial build는 114.674ms, unchanged currentness check는 105.8857ms, 동일 source rebuild는 125.9657ms였고 rebuild tree hash는 같았다. 이 첫 단위만 놓고 보면 changed-source cohort나 redeploy 비용은 아직 측정하지 않았다. 이후 세-target changed-common 관찰은 아래 M6 순서 2에서 분리해 기록한다.
- Fresh Claude Opus medium은 다섯 source text를 tool cutoff 없이 읽고 no-write를 지켰다. Host usage는 input 100, cache-create 68,458, cache-read 173,877, output 1,718, 44,893ms, USD 0.8160395였지만 system·discovery·반복 cache가 섞여 source-only token 비용은 `unproven`이다.
- Fresh Codex Sol medium은 installed skill을 찾았지만 `ReadAllBytes` 결과를 text로 model context에 넣지 않고 byte count만 출력했다. Filesystem 153,302B read는 사실이나 semantic read가 아니므로 Codex full-context behavior는 failed다. PowerShell에 없는 hash API 호출 오류도 보존하며 retry나 wrapper를 추가하지 않았다.
- **Proven**: 실제 대형 source의 byte-identical whole-module delivery, deterministic standalone build/currentness, Claude 한 full-text read와 no-write, 좁은 machine 비용. **Failed**: Codex model-context read와 그 hash command. **이 첫 단위에서 Unproven**: context/품질 우위, exact source-only tokens, changed-source cohort, 두 번째 target, inverse impact, 9-target·production integration. Changed-common cohort는 이후 E-030의 세-target 관찰에서 좁게 닫힌다.
- Evidence: `evals/m6/results/resume-whole-module-pressure-2026-09-14.json`, 선택·재검토 조건은 E-029.

## M6 순서 2 — 세 target common/specific boundary pressure

- Historical Product·Work entry와 planning evidence를 Git object `fa05d8269cf8dda8035f2a48aaa95b6aef7641be`에서 byte-identical하게 같은 measurement package에 추가했다. Product는 common+planning, Work는 common+state, 기존 Resume는 common+state+verification+baseline을 materialize한다. 이 source는 pressure evidence일 뿐 architecture baseline·fallback·runtime·live import·answer key가 아니다.
- `inspect`는 `commonPrinciples`의 Product/Resume/Work 세 consumer, `statePredicates`의 Resume/Work 두 consumer, `planningEvidence`의 Product 한 consumer를 정확히 반환했다. 수동 source→consumer tracing 실패가 없으므로 inverse impact는 열지 않았다.
- 세 target build는 이 머신에서 146.6147ms, unchanged rebuild는 161.4289ms였고 Product tree `421ecf23...`, Resume `42e9b038...`, Work `12bfb4a6...` hash는 두 build에서 같았다. 모두 standalone artifact-intact/source-current였고 installed Product·Work tree도 host 실행 전후 같은 상태였다.
- Fixed initial read는 Product 86,154B, Work 99,916B, Resume 154,345B다. Fresh Codex Sol medium과 Claude Opus medium은 Product brief와 Work source/test/progress의 자연어 의미 작업을 target별 한 번씩 완료했고 coordinator reread에서 입력 hash 불변과 실제 output bytes를 확인했다.
- Codex input usage는 Product 473,029, Work 1,175,256 tokens였다. Claude의 cache-create/read 합계는 Product 233,489, Work 453,384 tokens였다. 이는 system·discovery·cache·tool 대화를 포함해 source-only 비용으로 귀속할 수 없다. Work Codex는 combined read truncation, malformed local path와 두 failed chunk command 뒤 같은 run 안에서 full read를 완료했다. 첫 Resume Codex 실패는 재시도하지 않았다.
- Canonical source를 바꾸지 않은 임시 복사본에서 common module에 newline 한 byte를 추가하자 기존 Product·Resume·Work tree 모두 artifact-intact를 유지하면서 source-stale이 됐다. 기존 build 한 번은 214.8074ms였고 새 세 tree 모두 artifact-intact/source-current가 됐다. 이는 세 consumer의 changed-common currentness 전파와 이 머신의 rebuild 비용만 증명한다.
- 실제 retained Fable 5.1 high audit `run_4816c4afff3e / task_7fb63040ace3 / dispatch ctx_d0c35bc1240c`의 read-only 결론과 Codex 판단은 whole-module delivery와 historical source granularity의 비용을 분리했다. Byte-identical historical prose의 전달 자체는 실패가 아니며, 현재 fixed read에서는 frozen minimal-read 조건이 충족되지 않았다. Prose 대비 총비용은 host 수치 오염 때문에 `unproven`이다. 네 번째 target은 common fixed read를 줄이지 못하고 actual tracing failure도 없어 inverse impact와 함께 열지 않는다.
- **Proven**: 세 실제 target의 one-owner common/specific graph, deterministic delivery/currentness, changed-common의 세 consumer 모두에 대한 stale 전파와 재build 복구, 네 단일 host run의 named behavior/effect. **Failed**: 이 historical granularity가 minimal-read 조건을 충족한다는 주장과 Work Codex의 값싼 안정 read. **Unproven**: 한두 target만 소비하는 module의 selective-stale 동작, source-only token 비용, unchanged prose 대비 총비용 우위, greenfield의 더 작은 source boundary, 반복성, 네 번째/9-target·production behavior.
- Frozen M6 채택 조건 중 independent delivery와 common 변경의 one-owner/all-consumer stale 검출은 통과했지만 minimal read는 미충족이고 전체 rebuild/redeploy를 포함한 산문 대비 총비용 우위는 `unproven`이다. Gate 전체는 통과하지 않아 현재 사용자 sequencing에 따라 순서 3~5와 M7을 시작하지 않는다. 이는 M7의 frozen dependency 실패가 아니다. M7은 core가 Devflow 용어를 갖지 않는다는 별도 의존을 가진다.
- Evidence: `evals/m6/results/three-target-common-specific-pressure-2026-09-14.json`, 선택·재검토 조건은 E-030.

## M7 — 비-Devflow domain의 bounded core generalization

- 진입 검사에서 `src/core`, `src/runtime`, `contracts`의 `stage`는 atomic build/exchange/record의 임시 filesystem staging 변수뿐이었고 `brief`와 `verification`은 없었다. 다만 `src/runtime/prepare.mjs`가 domain answer contract와 무관하게 `cardId`를 포함한 Verify-shaped field 목록을 packet에 고정해 안내하여 최초 dependency는 실패했다.
- 가장 작은 extraction으로 그 field 목록을 제거하고 domain-owned answer contract를 정확히 따르도록 한 문장만 mode-neutral하게 좁혔다. 새 schema·state·protocol은 만들지 않았고 historical prepare-record targeted test는 6/6 통과했다. 이후 core의 `cardId|card|brief|verification` 검색 결과는 0건이다.
- 실제 비-Devflow 예시는 museum-label editorial review 하나다. `evals/m7/editorial-review/`의 source graph는 observer, renderer, domain answer contract, 세 input과 한 output을 선언하고, standalone build는 tree SHA-256 `7e055de100a80aa20b968ce6979493f431cbfca7a830fd3e4ebae8a3a748ebea`로 artifact-intact/source-current였다.
- Coordinator-run Node 관찰에서 prepare는 domain fact 네 개와 `PREPARED`를 반환했고 generated packet에는 `cardId`가 없었다. Invalid answer는 `ANSWER_INVALID`와 no-write, valid answer는 `APPLIED`와 authoritative reread hash `3f4f0ec12c4c8572acbb091bdf7f12a18f9986ce58b2e0c25744957ed88929e5`, human prefix 보존을 보였으며 같은 exact record 재호출은 `APPLIED_ALREADY`였다.
- **Proven**: 한 비-Devflow domain에서 canonical source graph, observer, renderer, domain-owned answer contract와 generic runtime error를 기존 core/build/runtime으로 standalone 전달하고 machine-level apply/reread/idempotency까지 재사용했다. **Failed evidence retained**: 최초 core packet의 `cardId` 결합. **Unproven**: fresh AI discovery·semantic answer·editorial quality, 다른 domain·host·scene, prepare/fallback production adoption과 범용 behavior/effect.
- 상세 증거는 `evals/m7/results/editorial-review-generalization-2026-09-14.json`, 선택과 재검토 조건은 E-031이 소유한다. Full `npm test`, fresh host, install은 이 bounded gate에서 실행하지 않았으며 M8은 fresh audit와 사용자 승인 전에는 열지 않는다.

## M8 전 완결성 감사와 portable authoring 보정 — release-test 진입 가능, cutover 미준비

현재 alpha를 이름만 바꿔 production으로 승계할 수는 없다. 완결성 감사에서 확인한 portable authoring 결손은 optional prose capability `embeddedCoreTooling: "authoring-cli-v1"` 하나로 보정했다. Generated authoring skill은 이제 canonical CLI closure를 포함해 arbitrary project에서 repository·global runtime·network 없이 build/check/inspect/overview를 실행할 수 있지만, 이는 기계 delivery evidence이며 정상 설치 뒤 fresh authoring 행동과 종단 효과는 아직 `unproven`이다. 다음 scorecard의 `부분`은 구조 일부나 한 bounded observation이 있다는 뜻이며 전체 제품 claim 통과를 뜻하지 않는다.

| 요구 흐름 | 현재 evidence | 판정 | release 전 남은 것 |
| --- | --- | --- | --- |
| Authoring | M5 fresh author가 repository 안에서 Product target 하나를 저작했고, canonical `SKILL.source.md`가 목적·owner·prose/record-only 선택·검증 경계를 안내한다. Generated authoring skill은 고정 embedded CLI를 전달한다. | 부분 | 별도 project의 기계 실행은 통과했지만 정상 설치된 fresh AI의 authoring 품질과 종단 효과는 release test에서 확인해야 한다. |
| Deterministic build/currentness | M1 closed schema/build/receipt, M5 29/29 coherent suite, authoring target double-build와 artifact/source check가 있다. | proven(기계) | 최종 candidate에서 한 번의 coherent suite와 generated diff 검토가 필요하다. |
| Standalone install | M5의 개별 pilot target은 standard installer와 isolated host에서 current tree를 사용했다. Embedded CLI는 생성된 skill subtree 안에서 별도 source project를 build했고 sibling/global core나 network를 참조하지 않았다. | 부분 | Production identity의 authoring skill과 새 target을 같은 정상 설치 흐름에서 아직 증명하지 못했다. |
| Fresh use/effect | Product·Direct·Work·Verify·Resume는 각자 bounded fresh observation과 coordinator reread를 가졌다. | 부분 | 다른 fixture·반복·host breadth는 unproven이며 stage 승리를 일반화하지 않는다. Release에서는 한 실제 capability의 종단 흐름만 다시 본다. |
| Maintain/recovery | Exact inspect와 safe record recovery는 기계 evidence가 있고 Resume는 한 complete-chain fixture에서 통과했다. Fresh maintainer 일곱 질문은 넓은 검색과 command failure로 부분 실패했다. | 부분/failed retained | On-demand overview의 실제 human benefit, fresh maintainer의 bounded owner 수정과 stale/recovery 한 장면이 필요하다. |
| Framework navigation | Whole original과 heading index의 deterministic materialization/currentness는 proven이다. L0 6개 delivery 외 L1/L2 상대 품질·비용과 index 왕복 절감은 검증되지 않았다. | unproven(pre-gate) | Release task가 고위험 판단을 실제 요구할 때 §0/§0.1 self-routing과 read bytes를 한 번 관찰하며 별도 matrix를 만들지 않는다. |
| Exact source-graph inspect | Package/module/target/consumer/artifact/mechanism/I-O의 exact current view와 M6 three-target 관계는 기계적으로 통과했다. Undeclared requirement/check/external boundary는 gap으로 남긴다. | proven(선언 graph) | 자연어 의미·effect를 graph가 증명한다고 승격하지 않는다. 실제 tracing failure 전 inverse impact를 열지 않는다. |
| Human comprehension | 반복된 전체 구조 질문과 M5 maintainer 부분 실패가 D-13 수요를 열었다. `overview --source`는 현재 graph/build plan에서 한 non-authoritative Markdown view를 on demand로 계산한다. | delivery proven, effect unproven | 실제 사람이 관계를 더 빨리 이해하는지는 release audit에서 한 번 확인한다. 저장 문서·README·AI router로 복제하지 않는다. |

### D-13 projection evidence

- `src/core/human-overview.mjs` 하나가 package identity, entry description, module→consumer, target mode/source/import/mechanism/I-O, generated artifact와 대표 flow만 current graph에서 계산한다. Build artifact 목록은 별도로 재서술하지 않고 canonical `planTargetBuild`를 재사용한다.
- 출력은 stdout뿐이며 `generated/non-authoritative`, generator version, `sourceGraphSha256`, 표시 관계만의 `projectionInputSha256`, `current-at-generation`, source path check와 stale warning을 가진다. Generated skill, Framework heading index, AI runtime/router에는 들어가지 않는다.
- Authoring graph의 현재 `sourceGraphSha256`는 `0e416421fb0cce673a3d2fe7073f379fb483edaec257d37735fb1a57e7ecbdd6`, `projectionInputSha256`는 `6e20401ef6bd8a8fb5faca0442345b6b2fa81e7f5e19d687c3391e03451ff1e7`이다. Projection에 표시하지 않는 entry body 변경은 전자만 바꾸고 후자를 유지하는 기존 선택적 currentness 계약은 변하지 않았다.
- Targeted `tests/inspect.test.mjs`는 3/3 통과했다. Current authoring target은 tree SHA-256 `baea9a37b0b2c3c1983791a593bb418308414405ad83ffdeb8abe795e8dda88c`로 artifact-intact/source-current다. 이는 deterministic projection과 package delivery만 증명하며 human comprehension effect는 `unproven`이다.

### Bounded embedded authoring CLI evidence

- Prose target schema에는 optional `embeddedCoreTooling`이 추가됐고 허용값은 `authoring-cli-v1` 하나다. Non-prose mode와 다른 값은 closed schema에서 거부한다. 선언은 현재 authoring target 하나뿐이며 build는 targetId/packageId가 아니라 이 필드만 본다.
- `src/core/build.mjs`의 고정 목록은 `package.json`, `src/core` 10개, `src/runtime` 9개, `contracts` 7개를 상대 layout 그대로 `scripts/skill-rails-cli/`에 materialize한다. 구현 전 측정치는 27 files/98,878 bytes였고 owner/schema 변경을 포함한 현재 canonical payload는 27 files/100,392 bytes, sorted path·byte·hash row manifest SHA-256은 `b136454baa79874738521a96fc2824fac8a0a8a48fb074ac3bd8f3da8990a0c3`다. 모든 파일은 기존 receipt의 source/artifact hash와 tree hash에 들어간다.
- `tests/build.test.mjs` targeted 13/13은 exact closure와 receipt hash, unknown value와 non-prose rejection, generated skill-local CLI의 별도 project inspect/overview/double-build/check를 검증했다. Default `npm test`는 이 coherent 단위에서 한 번 실행해 31/31 pass했다. 이는 delivery, deterministic safety와 source currentness만 증명하며 fresh AI behavior, 정상 installer effect와 prose 대비 총비용은 증명하지 않는다.

### 정확한 release-test 계획

1. Portable authoring delivery는 E-033의 bounded embedded CLI로 선택했다. 두 번째 값·consumer·closure 또는 domain executable 수요가 나타나면 구현을 확장하지 않고 사용자 결정으로 되돌린다.
2. 현재 candidate의 canonical source와 generated target은 exact closure·receipt, isolated double-build/check와 coherent default suite를 통과했다. Release candidate가 고정되면 배포 전 generated diff와 source currentness를 한 번 다시 확인한다.
3. M0 capsule을 새 temporary root에서 inventory 257/257와 content hash로 복원 검사하고 active build/test/runtime가 archive를 traverse하지 않는지 확인한다. POSIX mode를 검증하지 못하면 계속 `unproven`으로 둔다.
4. 승인된 production identity의 exact commit/tree를 standard installer로 중립 Codex·Claude project에 project-local 설치하고 기존 global `skill-rails`와 `CODEX_HOME` 불변을 확인한다.
5. 같은 작은 비-Devflow capability로 fresh author가 목적·owner를 정하고 source를 작성해 deterministic build한다. 별도 unfamiliar consumer가 standalone target을 실제 사용하고, maintainer가 exact inspect와 on-demand overview로 한 bounded owner 변경을 한 뒤 rebuild/currentness와 stale 또는 recovery 한 장면을 닫는다.
6. Transcript, read bytes, tool calls, wall time, build/rebuild cost와 actual reread effect를 receipt에 기록한다. Structural pass는 behavior/effect로 승격하지 않고 prose-relative total cost가 여전히 불명확하면 `unproven`으로 둔다.
7. 위 결과를 fresh audit로 검토한 뒤에만 identity/`latest`/release cutover를 한 번 결정한다. Publish, 기존 global 교체와 archive 삭제는 각각 별도 승인·실행 경계로 유지한다.

현재 readiness 판정은 **portable delivery의 기계 경계는 닫혔고 release test를 설계할 증거는 충분하지만 production cutover는 준비되지 않음**이다. D-13 선택은 E-032가, embedded CLI의 선택·hard exit는 E-033이 소유한다.

## M8 pre-release end-to-end — produced-skill acceptance 통과, cutover 미실행

- 별도 일반 Git project에서 `npx skills@latest add <local-current-repository>`를 사용해 current `skill-rails-next`를 Codex와 Claude의 project-local 표준 위치에 설치했다. 두 설치는 generated tree `baea9a37b0b2c3c1983791a593bb418308414405ad83ffdeb8abe795e8dda88c`와 같고 artifact-intact/source-current였다. Remote publish, 수동 copy, global overwrite와 `CODEX_HOME` 변경은 없었다.
- Fresh Codex Sol medium은 installed entry와 embedded CLI로 두 prose target, 한 genuine shared module인 `community-workshop-communications` package를 만들었다. 두 독립 build는 accessibility `239badd...`, announcement `f908bb79...`로 각각 동일했고 inspect/overview/artifact/currentness가 통과했다. Observer, renderer, answer contract, state, 새 schema나 runtime은 추가하지 않았다.
- Shared owner `modules/fidelity-and-audience-safety.md`를 한 번 바꾸자 두 real consumer가 모두 `artifactIntact=true`, `sourceCurrent=false`가 되었고 두 affected target만 재빌드해 announcement `4aaeae42...`, accessibility `a7a4d72a...`로 current를 복구했다. Normal installer 재설치 후 Codex·Claude 위치 모두 같은 artifact hash를 가졌다.
- Fresh Claude Code 2.1.270/Opus medium bypass 1회는 두 installed target을 발견해 `outputs/announcement.md` 570B와 `outputs/accessibility-review.md` 921B를 만들고 input과 두 output을 reread했다. Coordinator reread는 두 UTF-8 effect와 factual restrictions, confirmed/unconfirmed 분리를 확인했다. Host wall time은 41,990ms, tool call은 11, file read는 always 6,081B와 completion reread 1,986B였다.
- Produced announcement target은 8 files/19,103B이며 domain prose 2,667B, standalone executable 12,206B, metadata/receipt 4,230B다. Accessibility target은 8 files/19,395B이며 domain prose 2,919B, executable 12,206B, metadata/receipt 4,270B다. Executable은 artifact check용 설치 payload이고 fresh using AI는 이를 읽지 않았다. 쓰기 전 필요한 실제 파일은 두 entry, 두 materialized shared-module copy, current input의 5개뿐이었고 Skill Rails 내부 호출은 0회였다. 두 target을 한 요청에서 함께 사용해 shared artifact 1,534B를 두 번 읽은 overhead는 있었지만, 이는 별도 owner가 아니라 독립 설치성을 위한 bounded generated copy이며 이 한 장면만으로 target 결합을 도입하지 않는다.
- 동결 concept §§2.7~2.10, 4.2~5.4, 10, 12, 13, 15, 19, 22에 대조하면 현재 output은 legacy 답안·중복 owner·semantic state·내부 workflow vocabulary를 들이지 않았고, AI meaning과 deterministic integrity/currentness를 분리했으며, 작은 비-Devflow consumer의 실제 behavior/effect만 주장한다. Standalone copy의 12,206B executable은 AI context가 아니며 한 owner 변경과 artifact/currentness 확인이라는 제거 비용이 명확하다. Framework는 authoring/audit reference로만 쓰였고 using target runtime이 아니며 그 인과적 효용은 계속 unproven이다.
- **Proven**: 이 한 project에서 정상 local-source installer, installed authoring entry와 embedded CLI, two-target deterministic build, one canonical common owner와 standalone artifact copy, two-consumer stale 전파와 affected-only recovery, unfamiliar Claude behavior와 실제 reread effect. **Output-side failed**: 없음. **Non-blocking authoring-process concern**: Codex input 468,994 tokens, unsupported CLI-help probe와 shell command discipline. **Unproven**: Framework navigation의 순이익, exact author tool-call/wall telemetry, authoring-process token attribution, 반복성·다른 도메인·public identity와 production cutover.
- Codex author raw stream을 durable file로 capture하지 않아 exact tool-call 수와 wall time은 재실행 없이 복원할 수 없다. 이 telemetry gap은 반복 실행이나 새 harness로 덮지 않는다. 높은 authoring input usage가 generated target의 크기·read path·경직성·semantic effect를 악화한 인과는 관찰되지 않았으므로 output acceptance와 혼동하지 않는다. 상세 evidence는 `evals/m8/results/pre-release-end-to-end-2026-09-14.json`, 결정과 재검토 조건은 E-034가 소유한다.

현재 판정은 **produced-skill pre-release acceptance 통과, release operations 미실행**이다. 남은 M8은 current candidate의 bounded final audit, coherent release commit/remote candidate 확인, 공식 `nanomia-ai/skill-rails` installer 검증과 identity/`latest`/global 교체/archive 각각의 승인뿐이며 author telemetry를 위해 이 flow를 반복하지 않는다.

## M8 final candidate audit — release candidate 통과

- Post-consumer input `inputs/workshop.md`는 495B, SHA-256 `e7de157a8fa01d370b86a3ff2a3c7fdd6b510f8da3179f2528eeccbef52d93c5`로 pre-consumer receipt와 같았다. Claude session `7a56f789-3067-4197-8b5b-d8febd72d735`는 `--no-session-persistence`로 실행되어 exact project session directory에 durable raw transcript가 없다. 따라서 host가 반환한 run metadata와 coordinator가 재읽은 output bytes/hash만 evidence이며 raw session authority는 주장하지 않는다.
- Canonical production identity는 private metadata `@nanomia/skill-rails@1.0.0`, target/entry `skill-rails`로 좁혔다. Closed schema/state의 `skill-rails-next` namespace와 historical pilot identity는 protocol/evidence이므로 이름 승계와 함께 바꾸지 않았다.
- Rebuilt generated authoring target `cab9710da8105611dbb56e8d5e4b8ca4c1721378feec1a30f646ed96690b4fc7`은 artifact-intact/source-current다. `npm pack --dry-run --json`은 39 entries, packed 63,826B/unpacked 227,085B이고 payload는 README, package metadata와 standalone generated skill만 포함하며 legacy/evals/tests/source repository root를 포함하지 않았다.
- Official public delivery는 npm registry package가 아니라 public GitHub repository `nanomia-ai/skill-rails`를 읽는 `npx skills@latest` 경로다. `@nanomia/skill-rails`와 alpha package는 registry에 없으므로 `npm publish`나 dist-tag를 발명하지 않고 root package는 private로 유지한다.
- Release-proportional `npm run verify`는 31/31 pass했다. 이는 candidate delivery·safety·source currentness만 증명하며 M8의 prior fresh behavior/effect 범위를 넓히지 않는다. Force/history rewrite, README 변경과 archive 삭제는 계속 승인 밖이다.

현재 판정은 **production candidate audit 통과, remote push와 공식 installer cutover 실행 전**이다. 상세 값은 `evals/m8/results/pre-release-end-to-end-2026-09-14.json`의 `finalCandidateAudit`이 소유한다.

## M8 production cutover — repository release와 설치 완료

- Coherent accumulated M5~M8 candidate commit `e321879dc3b1fbadf3677eb1eb06abb7d0f46551`(tree `f6bcf7479a8af9f11b9a4a57a31b0a8fb3113295`)을 기존 `origin/main`에 force 없이 `0369324..e321879` fast-forward했고 `git ls-remote`로 같은 remote head를 확인했다.
- 공식 delivery는 `skills@1.5.26`이 public `nanomia-ai/skill-rails` repository를 읽는 경로다. Installer resolved skill hash는 `9f8619d23436036ad31ebc069d4f5cf47a797b9e7fb9b9b011268448fda0d685`였고 npm package publish/dist-tag 작업은 없었다. Installer security summary는 Gen safe, Socket 1 alert, Snyk low였으며 이번 출력에는 alert 상세가 없었으므로 그 원인을 추정하지 않는다.
- 승인된 production 교체 전 두 host의 기존 `skill-rails`는 각각 63 files/1,028,325B였고, 교체 뒤 Codex `~/.agents/skills/skill-rails`와 Claude `~/.claude/skills/skill-rails`는 각각 36 files/201,705B, task-local path+content SHA-256 `52e4070a56545ba552a6cd9cf4e4ef2b7b23a1619012b8eeabbb11581f98c921`로 같았다. 두 skill-local CLI integrity check는 target `skill-rails`, tree `cab9710...`, artifact-intact를 반환했다. Installer는 이 skill 하나만 선택했고 post-install global list에는 기존 unrelated skill 7개가 남아 있다.
- 별도 일반 project `D:/Projects/Private/nanomia/skill-rails-production-smoke-20260914-e321879`의 Codex·Claude project-local 표준 위치에도 같은 36-file tree를 설치했다. Fresh Codex Sol medium은 `.agents/skills/skill-rails`, fresh Claude Opus medium bypass는 `.claude/skills/skill-rails`를 각각 발견해 skill-local CLI integrity check를 통과했다. 이 smoke는 discovery와 artifact check만 증명하며 M8 prior authoring/use/effect 범위를 넓히지 않는다.
- Codex smoke는 문서에 없는 `--help`를 두 번 시도한 뒤 entry의 문장과 CLI source에서 정확한 `check --out`을 찾아 통과했고 168,545 input tokens를 보고했다. 이는 authoring entry의 command-discovery 마찰과 host fixed-context concern이며 generated target 품질이나 이전 실제 effect를 실패로 바꾸지 않는다. 같은 실패가 실제 저작·복구를 막는 반복 evidence가 생길 때만 기존 CLI/entry owner의 최소 개선을 검토한다.
- `CODEX_HOME`은 `C:/Users/joinj/AppData/Roaming/orca/codex-runtime-home/home` 그대로였고 README, 두 동결 계획과 legacy capsule은 바꾸거나 삭제하지 않았다. Exact values와 좁은 claim은 M8 receipt의 `productionCutover`가 소유한다.

현재 판정은 **M8 production repository cutover와 정상 두-host 설치 완료**다. Broad host/domain repeatability, Framework의 인과적 이익, authoring-process 비용 효율, POSIX capsule mode 복원은 계속 `unproven`이다.

## Post-cutover practical closure — CLI 복구와 stale Resume 한 장면 통과

- 반복 관찰된 command-discovery 마찰을 기존 owner인 `src/core/cli.mjs`에서만 좁혔다. No-args, `help`, `--help`는 모두 exit 0과 동일한 짧은 synopsis를 내고 build/check/inspect/overview의 최소 호출형과 기존 argument error의 `nextAction` 경로를 알린다. Canonical authoring entry는 command 목록을 복제하지 않고 이 synopsis로 복구하는 방법만 소유한다.
- 기존 generated-authoring 별도-project test에 세 entrypoint의 실제 embedded copy 실행을 추가했고 targeted `node --test tests/build.test.mjs`는 13/13 pass했다. Canonical rebuild tree `978eb4f64d60eade4cd51e7aff058d88f7ccd6d3078b3b79164bb45f1f2dee16`은 artifact-intact/source-current다. 새 help schema, parser layer, tooling 값이나 runtime은 없다.
- 별도 일반 project의 prose-only `release-recovery-resume` target은 세 item과 네 state file만 읽도록 저작했고 generated tree `96741e5fab42993d37de0c05537789bcf2f6902a330e319193a829cf2358250c`로 두 독립 build가 같았다. Fresh Codex Sol medium 1회는 installed target을 골라 C1 auth-write pass/approval을 C2에 대해 stale/incomplete로 낮추고, C2와 독립인 operator-runbook 완료를 보존하고, test 미실행 retry-after를 pending/unsupported로 유지한 뒤 C2 auth-write test 실행 하나만 next action으로 반환했다.
- 이 consumer의 실제 domain read surface는 generated entry 1,664B와 state 네 파일 1,651B, 합계 3,315B였다. Worker 환경상 Orca/RTK 지침도 읽었지만 Skill Rails implementation internals는 읽지 않았다. 네 state file의 전후 SHA-256와 Git status는 동일해 project write가 없었다. Host가 total wall/read telemetry를 노출하지 않았으므로 여섯 exec wall time 외 값은 `unproven`으로 둔다.
- 이번 owner 변경의 실제 consumer는 production authoring target 하나뿐이므로 새 shared-currentness 장면을 만들지 않았다. M8의 genuine two-consumer owner-change evidence는 그대로 유효하지만 새 breadth로 올리지 않는다. `docs/authoring-lessons_ko.md`의 부재는 E-004의 의도된 active-tree 제거와 일치해 별도 manual을 만들지 않았다.
- 구현과 behavior evidence가 고정된 뒤 `npm run verify`를 정확히 한 번 실행해 31/31 pass했다. 이는 전체 repository의 구조·deterministic safety·currentness를 확인하지만 fresh recovery effect는 위 단일 관찰만 소유한다.
- **Proven**: shipped generated route의 no-args/help 복구, 이 한 stale/unsupported recovery scene의 unfamiliar behavior와 no-write effect. **Failed**: 없음. **Unproven**: 반복성, 다른 Devflow recovery·host·model, host-total 비용, Framework/index 인과와 shared-currentness 추가 폭. 상세 receipt는 `evals/m8/results/practical-closure-2026-09-14.json`이 소유한다.

현재 판정은 **한정된 실제 Devflow 적용을 즉시 시작할 수 있음**이다. 이 판정은 실패한 Devflow의 role renderer·`DISPATCH`·`project-state` observer·P2 spec을 Skill Rails 요구로 승계하지 않는다. 그 형식 아래의 실제 필요는 짧은 standalone entry, 한 shared owner, 현재 artifact에서의 AI 판단, 그리고 한 deterministic output에만 쓰는 record-only가 소유한다. 첫 실제 적용도 prose-first·한 owner·현재 근거 우선 경계를 유지하고, 그 결과를 broad recovery나 Framework 우위로 승격하지 않는다.

## Post-release real-use vertical slice — 두 host의 실질 개발·검증 effect 통과

- Public `origin/main`의 `ff25f7b`를 정상 `npx skills@latest add nanomia-ai/skill-rails --skill skill-rails --agent codex claude-code --copy -y`로 일반 별도 project `D:/Projects/Private/nanomia/rollout-lens`에 설치했다. 두 host의 authoring tree는 `978eb4f...`로 artifact-intact였고 `CODEX_HOME`은 바꾸지 않았다.
- Installed authoring entry와 CLI로 rollout 정책 변경을 위한 prose-only Plan·Work·Verify target 세 개를 저작했다. `rollout-policy` 한 source만 Work와 Verify가 import하고 두 generated copy의 SHA-256은 `52cdbc81...`로 같다. Exact inspect는 이 owner와 두 consumer만 반환했으며 double-build, source-current, artifact-intact와 양 host 설치 hash가 모두 일치했다. Observer, renderer, record/prepare, packet, fallback, durable state, 새 schema나 domain executable은 만들지 않았다.
- Fresh Codex Sol medium YOLO는 project-local Plan·Work skill을 찾아 plan, `src/evaluate.mjs`, 기존 test와 progress를 만들거나 수정했고 effect를 reread했다. Coordinator와 후계 maintainer의 독립 실행은 10/10을 확인했다. Fresh Claude Opus medium bypass는 같은 policy copy를 쓰는 Verify skill로 독립 decision-table test와 verification·recovery 문서를 만들고 reread했으며 source defect가 없어 production source를 바꾸지 않았다. Coordinator와 후계 maintainer의 최종 실행은 47/47, 약 0.19초였다.
- Generated entry는 Plan 1,229B, Work 1,559B, Verify 2,070B였고 Work·Verify의 조건부 shared reference는 각각 2,074B였다. 보고된 실제 file read를 현재/baseline bytes로 합산하면 Codex domain read는 28,863B, Claude는 35,075B이며 Git diff output과 환경 instruction은 포함하지 않는다. Codex host wall은 4분 18초, Claude는 2분 11초였다. Claude tool call은 17회, Codex는 transcript 47 entries에서 최대 23 round trip까지만 알 수 있고 exact split과 두 host token totals는 `unproven`이다.
- Codex의 Windows command recovery 세 건과 불필요한 두 번째 test 실행, Claude의 shell quoting 실패와 즉시 제거된 zero-byte stray file을 숨기지 않는다. Claude의 5,576B table 한 파일은 일부 기존 case와 겹치지만 allow-over-segment, exact bucket boundary와 validation-before-precedence의 다른 경로를 한 fast domain test에서 확인했다. 새 harness·schema·기계가 없고 결과를 줄이거나 다시 실행해도 adoption 결정이 바뀌지 않으므로 `mixed_not_blocking`으로 닫는다.
- **Proven**: 이 project에서 public final-byte authoring delivery, 세 standalone target, 한 shared owner와 두 consumer, Codex의 실질 plan·code·test·progress effect, Claude의 실질 test·verification·recovery effect, 양측·coordinator·후계 maintainer reread와 clean final commit. **Failed**: 없음. **Unproven**: unguided control 대비 인과적 비용·품질 우위, 반복성·통계적 host 안정성, token totals, 이 project에서 새 shared-owner edit의 stale/rebuild effect. 마지막 항목은 M8 기존 two-consumer receipt의 좁은 evidence를 반복하지 않는다.

상세 receipt는 `evals/m8/results/post-release-real-use-vertical-slice-2026-09-14.json`이 소유한다. 현재 판정은 **실제 Devflow adoption을 prose-first·한 owner·현재 artifact 우선으로 시작해도 알려진 Skill Rails redesign blocker가 없음**이다. 이는 broad Devflow 성공, Framework 우위나 비용 절감을 증명하지 않으며 첫 실제 두 target에서 큰 always-read shared module 또는 실제 multi-output/lost-update 필요가 생기면 기존 재개 조건으로 되돌린다.

## v1.0.0 문서·명칭 closure — 현재 역할과 역사 좌표 분리

- 선택형 판단 원문의 현재 역할에 맞춰 source path를 `docs/guide/ai-skill-evolution-method_ko.md`, authoring module id를 `skillEvolutionMethod`로 바꿨다. Generated target의 reference와 semantic-free heading index도 canonical build를 통해 같은 이름으로 바뀌었으며 generated 파일을 직접 수정하지 않았다.
- 현재 generated tree는 `e26b637ad076a66971cda8a18405262fc70d3320d9d590dcd3c4cd3fde17fcc7`, 36 files/202,763B이고 artifact-intact/source-current다. Authoring build와 repository boundary targeted test는 15/15 통과했다.
- 과거 M5 Framework protocol과 결과는 당시 이름의 evidence로 유지한다. Source path를 직접 여는 historical harness와 현재 authoring sentence anchor만 새 canonical 위치에 맞췄고 harness 자기검사 5/5가 통과했다. 새 lane, receipt, schema 또는 fresh-agent 실행은 만들지 않았다.
- 변경이 고정된 뒤 default `npm run verify`는 31/31 통과했고 별도 CLI check도 같은 tree를 artifact-intact/source-current로 확인했다. 이는 명칭·routing·deterministic delivery 회귀만 확인하며 기존 fresh behavior와 effect 범위를 넓히지 않는다.
- `AGENTS.md`가 동결 plan, Evolution ledger, current product, evidence, status, version review와 선택형 진화 방법의 수명주기를 한 maintainer route에서 구분한다. `docs/reviews/v1.0.0_ko.md`는 목적 대비 합격선과 확신의 범위를 owner 문서에 연결하는 완료 판단 기록이며 구현·증거 정본을 복제하지 않는다.
- 두 동결 plan이 가진 이전 guide 상대 링크는 frozen bytes를 수정하지 않고, 이전 path의 짧은 비정본 안내가 현재 `ai-skill-evolution-method_ko.md` 정본 하나로 연결한다. 이 안내는 authoring source graph나 generated npm payload에 포함되지 않는다.
- 비추적 empty `.agents/skills/`와 `.tmp/`는 파일 0개와 exact repository-local path를 확인한 뒤 제거했다. 이는 installed skill이나 legacy evidence 삭제가 아니다.
- Generated receipt의 기존 `packageId`, `packageVersion`, `coreVersion`, `targetId`, `treeSha256`를 source-side `check`와 installed `scripts/run.mjs check`가 함께 반환하도록 했다. 새 version 파일, module별 version, remote-latest 추정이나 registry dependency는 추가하지 않았다. Targeted build test 13/13은 source check와 standalone copied target 양쪽의 `natural-language-pilot@0.0.1`, core `1.0.0` 자기 식별을 확인했다.

이 closure는 기존 행동·effect·비용 evidence를 넓히지 않는다. 특히 진화 방법의 인과적 이익과 broad host repeatability는 계속 `unproven`이다. Root와 authoring package version은 새 architecture의 첫 안정 계약인 `1.0.0`을 유지한다. 이 검사 시점에 아직 수행하지 않았던 commit, push, Git tag와 host 재설치의 후속 결과는 다음 절이 소유하고, 명칭 결정과 재검토 조건은 E-036이 소유한다.

## v1.0.0 release closure — repository tag와 두 host 재설치 완료

- Release commit `213245ec9f711027431869e907d2d246d2cf41c6`을 `origin/main`에 non-force fast-forward했고 annotated tag object `ed9f931ae2a09da67e7ccc6704c2227abc6c7d9a`의 peeled commit이 release commit과 같음을 local과 `git ls-remote`에서 확인했다.
- 공식 전달 경로는 npm package publish가 아니라 README의 `npx skills@latest add nanomia-ai/skill-rails` repository install이다. `skills@1.5.26`으로 global scope에서 `skill-rails` 하나와 Codex·Claude Code를 명시해 설치했으며 installer skill hash는 `ec0d5e4c465c37bc359ff03ceef99a79bb3250fdb963b1e867179be39e6023f3`다.
- Codex의 `~/.agents/skills/skill-rails`는 installed directory이고 Claude의 `~/.claude/skills/skill-rails`는 그 exact directory를 가리키는 junction이다. 양쪽 view는 36 files/202,763B, receipt file SHA-256 `f3af08ec5587568bfe83684fbd0fa6ea4a603fe71c2d089aea86f204f4846344`로 같고 installed `check`가 `skill-rails-authoring@1.0.0`, core `1.0.0`, target `skill-rails`, tree `e26b637ad076a66971cda8a18405262fc70d3320d9d590dcd3c4cd3fde17fcc7`, `ARTIFACT_INTACT`를 반환했다.
- `CODEX_HOME`은 기존 `C:/Users/joinj/AppData/Roaming/orca/codex-runtime-home/home`에서 바꾸지 않았다. Installer assessment는 Gen safe, Socket 1 alert, Snyk low였고 출력에 alert 원인 상세가 없으므로 해석하지 않는다. 설치 전 discovery probe 하나는 installer가 `--list`와 `--json` 결합을 지원하지 않아 실패했지만, 지원되는 `--list`는 public repository에서 active skill 하나만 찾았고 실제 install과 두 runtime check는 성공했다.
- 최종 source tree의 `npm run verify`는 31/31, 보존된 historical M5 harness 자기검사는 5/5 통과했다. `npm pack --dry-run --json`은 39 entries, packed 64,052B/unpacked 228,143B이며 설치 payload에는 README, package metadata와 generated `skills/skill-rails/`만 있고 legacy, evals, fixtures, authoring source와 repository tests는 없다.

이 release closure가 새로 proven으로 만드는 것은 exact public commit/tag 전달, 두 이름 붙인 host의 같은 installed bytes와 version 자기 식별뿐이다. Fresh Devflow 저작·장기 update·remote latest 판정과 다른 host/model 반복성은 이 설치 smoke만으로 proven으로 올리지 않는다.

## v1.0.1 candidate — entry와 module 분할 계약 명료화

- 사용자의 실제 사용 전 질문에서 현재 source graph가 entry와 shared/target module을 분리할 수 있지만, canonical authoring entry가 “언제 분리하고 언제 함께 둘지”를 직접 닫지 않아 cold author가 길이나 주제만으로 분할하거나 optional module의 read condition을 생략할 여지가 확인됐다. 이는 새 tree 기능의 부재가 아니라 기존 whole-file module 경계의 전달 결함이다.
- Canonical step 4는 entry를 모든 분기를 해석하는 데 필요한 핵심 배경·의도, 목적·사용 trigger·운영 경계, 직접 둔 공통 규칙 또는 그 shared owner를 향한 unconditional pointer, 현재 입력, 완료 evidence와 각 optional module의 정확한 read condition을 함께 두는 최소 완전 always-read contract로 정의한다. Read condition은 해당 module을 열기 전에 현재 작업과 선언된 입력으로 판정할 수 있어야 한다. 실제 작업이 의미 손실 없이 module을 건너뛸 수 있고 절감 읽기가 탐색·재읽기 비용보다 클 때만 whole-file module로 옮기며, 함께 판단해야 할 의미는 나누지 않는다. 여러 target의 같은 규칙은 module owner 하나가 소유하고 각 consumer entry가 실제 read condition을 밝힌다.
- 같은 bounded review에서 step 3의 생성 대상 목록에 빠졌던 `imported modules`를 추가했고, renderer/core가 맡는 안전 작업을 `mechanically decidable safety checks`로 한정해 semantic safety와 permission judgment를 domain source·AI·user에 남겼다. 의미가 불투명했던 `colocated edge`는 inspect에 relation이 없으면 gap을 명시하고 관찰된 유지보수 실패가 필요성을 보일 때 canonical owner에만 relation을 추가한다는 평문으로 바꿨다.
- 초기 Codex 계열 읽기 전용 교차 검토는 imported module 누락과 `safety work`의 의미적 오해 위험을 찾았다. 별도 Claude Fable 5 읽기 전용 반증 검토는 전체 판정을 PASS, known defect 0건으로 두면서 공통 규칙을 entry에 직접 반복할지 shared owner를 가리킬지 한 구절이 모호하다는 비차단 note를 냈고, 그 한 구절만 `common rules or unconditional pointers to their shared owners`로 좁혔다. 사용자 재검토 뒤 같은 Fable 세션으로 entry 전체를 다시 반증한 결과도 PASS였으며, 명시되지 않은 운영 경계만 비차단 위험으로 보고했다. Coordinator는 사용자가 함께 요구한 핵심 배경·의도와 module-open 이전 read-condition 판정 가능성을 같은 문장에 최소 추가했다. 다수결·전면 재작성·guide 재편·새 schema/router/test harness는 열지 않았다.
- Targeted `tests/build.test.mjs` 13/13과 최종 문구 exact bytes의 기본 `npm run verify` 31/31은 generated entry에 always-read contract, safe-skip, together-meaning과 mechanically-decidable safety anchor가 전달되고 기존 standalone/build/currentness 계약이 유지됨을 확인했다. Canonical generated target은 36 files/203,518B, tree `1268cac2b5532d8f5a8d191d2734e4cb921e3a5135ddc7d4827ebdc94ce3aae1`이며 source-side check는 source-current를, generated target의 standalone check는 `skill-rails-authoring@1.0.1`, core `1.0.1`, artifact-intact를 반환했다.

이 검사는 문구 전달과 기존 기계 계약의 회귀만 proven으로 만든다. 새로운 cold AI가 실제 Devflow에서 더 잘 분할하는 행동 효과, token 절감과 여러 domain 반복성은 `unproven`이며, 이를 닫기 위한 synthetic matrix는 만들지 않는다. 첫 실제 Devflow target에서 always-read 누락, 읽지 않아도 되는 module의 매번 로드, 함께 판단해야 할 의미의 분리 중 하나가 관찰될 때 해당 owner와 문구를 다시 검토한다.

## v1.0.1 release closure — repository tag와 두 host 재설치 완료

- 첫 candidate commit `abd838f2a705142a8bfbba7a76674b3c02da8c15` 뒤 최종 context-preservation 교정 commit `c4cbaa540663862211ab7690fd359e2dce309ee3`을 `origin/main`에 non-force fast-forward했다. Annotated tag object `9cd418c8e865494695e2c68d5aa37fa918872ca2`의 `v1.0.1` peeled commit은 최종 release commit과 같음을 local과 `git ls-remote`에서 확인했다.
- README의 공식 `npx skills@latest add nanomia-ai/skill-rails` repository 경로를 사용했다. `skills@1.5.26`으로 global scope에서 `skill-rails` 하나와 Codex·Claude Code를 명시해 설치했으며 installer skill hash는 `ee294f57f977baa4947d3bb5a620eed4592034a44d819060e57008c8ee17b836`다.
- Codex의 `~/.agents/skills/skill-rails`는 installed directory이고 Claude의 `~/.claude/skills/skill-rails`는 그 exact directory를 가리키는 junction이다. 두 host의 installed `check`는 `skill-rails-authoring@1.0.1`, core `1.0.1`, target `skill-rails`, tree `1268cac2b5532d8f5a8d191d2734e4cb921e3a5135ddc7d4827ebdc94ce3aae1`, artifact-intact를 반환했다. `CODEX_HOME`은 변경하지 않았다.
- Installer assessment는 Gen safe, Socket 1 alert, Snyk low였고 출력에 alert 원인 상세가 없으므로 추가 해석하지 않는다. `npm pack --dry-run --json`은 39 entries, packed 64,343B/unpacked 228,898B이며 payload는 README, package metadata와 generated `skills/skill-rails/`로 제한된다.
- 최종 source의 `npm run verify`는 31/31 통과했고 generated target은 36 files/203,518B, artifact-intact/source-current다. 설치 뒤 repository working tree도 clean이었다.

이 closure가 새로 proven으로 만드는 것은 exact public commit/tag 전달과 두 이름 붙인 host의 같은 installed v1.0.1 bytes다. 문구의 실제 cold-AI 행동 개선, 일반 산문 대비 token 절감과 첫 Devflow 적용 결과는 계속 `unproven`이며 `docs/reviews/v1.0.1_ko.md`의 재개 조건으로만 연다.

## v1.0.2 release — 기존 구조 선언과 새 semantic relation의 입장 조건 분리

- v1.0.1 전체 prompt 재감사에서 canonical step 5의 `observed maintenance failure` 조건이 두 종류를 함께 제한하는 충돌을 확인했다. 이미 target이 실제로 사용하는 input, output, import 또는 mechanism의 누락 선언은 처음부터 고쳐야 하지만, requirement/check/external-boundary 같은 새 semantic relation은 D-12대로 실제 유지보수 실패가 필요성을 보이기 전에는 추가하면 안 된다. Prose entry의 text reference와 import 누락을 current validator가 대조하지 않으므로 전자는 build/check를 통과하는 dead pointer가 될 수 있다.
- Coordinator는 처음에 사용자 요구·외부 제약·관찰 실패를 관계 추가 근거로 함께 열거하는 안을 검토했다. 기존 Claude Fable 5 세션과 첫 왕복에서 이 표현은 semantic edge 추론 허가로 넓어질 수 있다는 반론에 동의하고, existing structural declaration과 new semantic relation을 직접 구분하는 한 문장으로 좁혔다. 두 번째 왕복에서 Fable은 `actual target input, output, import, or mechanism that step 3 requires`라는 최종 문구가 기존 rule owner를 중복하지 않으면서 dead pointer를 닫고 D-12를 보존한다고 PASS했으며, 자신의 첫 대안은 철회했다. 남은 이견은 0건이다.
- Canonical entry만 수정하고 root/authoring package를 `1.0.2` candidate로 올린 뒤 generated target을 rebuild했다. 상세 판단 원문, schema, validator, router, runtime mode, README, 동결 계획과 v1.0.1 review는 바꾸지 않았다. 기존 build test에 generated entry의 structural-declaration과 semantic-relation 구분 두 anchor만 추가했고 새 test file, matrix 또는 fresh-agent run은 만들지 않았다.
- 기본 `npm run verify`는 31/31 통과했다. Generated target은 36 files/203,690B, tree `c67d7e651236713668b225ed7a07fd7a6cee765eb72eadb46be372b2e6fc43bd`이며 source-side check는 `skill-rails-authoring@1.0.2`, core `1.0.2`, artifact-intact/source-current를, standalone check는 같은 package/core/tree와 artifact-intact를 반환했다.
- Release 직전 같은 Claude Fable 5 세션이 canonical entry 39줄과 상세 판단 원문 975줄 전체를 읽고 다시 대조했다(`task_8b84a877a5d3`, dispatch `ctx_bb00d6536dee`). Step 3·4의 기존 변경은 최소·완전 계약을 보존하고, Step 5 교정은 구조 선언 누락과 새 semantic relation의 서로 다른 입장 조건을 일관되게 분리하며, entry와 guide 사이에 실제 다음 행동을 갈라놓는 충돌은 없다고 PASS했다. 구체적 blocker는 0건이었고 style-only 차이는 변경 근거에서 제외했다.

Release commit `e72bc29debae8f04efccadae56ab7fbe01823c95`를 `origin/main`에 non-force fast-forward했고, annotated tag object `f20fa142c668cb548fe514e58f3cc453eafe354b`의 `v1.0.2` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. README의 공식 repository 경로를 사용한 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 설치는 hash `14b9872ba23306a535056ebc8a651a19d990bb8eb6d7f4b4a411037774f65cc8`을 반환했다. Codex의 `~/.agents/skills/skill-rails`와 그 exact directory를 가리키는 Claude Code의 `~/.claude/skills/skill-rails` 모두 package/core `1.0.2`, tree `c67d7e651236713668b225ed7a07fd7a6cee765eb72eadb46be372b2e6fc43bd`, `ARTIFACT_INTACT`를 반환했고 교정된 Step 5 bytes도 양쪽에서 확인했다. `CODEX_HOME`은 변경하지 않았다.

이 evidence는 합의한 문구가 canonical source에서 generated target과 두 이름 붙인 host 설치본까지 동일하게 전달되고 기존 기계 계약이 회귀하지 않았다는 것만 proven으로 만든다. Cold author가 새 target에서 누락 import를 실제로 보완하고 관찰 없는 semantic edge는 만들지 않는 행동과 실제 비용 효과는 `unproven`이다.

## v1.0.3 release — prompt/runtime 최소 교정

- 전체 AI-facing surface 재감사에서 당시 v1.0.2 PASS는 canonical Entry와 guide만 읽은 좁은 판단이었음이 확인됐다. 현재 Entry에는 중요한 의미 결과를 후속 판단의 전제나 최종 결론으로 채택하기 전에 실제 의존한 현재 canonical owner를 다시 맞춰 보는 행동이 없었고, standalone에서 해소할 수 없는 `named receipts` 지시가 있었다. Record-only runtime은 공개하지 않는 `prepare`를 일부 `nextAction`에서 권했고, `OUTPUT_BUSY`는 active writer와 orphan lock을 구분할 사실이나 사람의 결정 경로 없이 대기만 지시했다. Verify pilot Entry는 `<target-root>`를 정의하지 않고 `state: absent` 입력도 읽으라고 해석될 수 있었으며, maintenance snapshot은 과거 Entry+guide PASS를 전체 prompt 감사처럼 요약했다.
- Canonical authoring Entry에는 step 4를 늘리지 않고 consequential semantic result가 후속 전제 또는 최종 수용에 쓰일 때만 실제 의존한 current owner bytes를 다시 읽는 한 문장을 추가했다. 방금 같은 bytes를 읽은 경우는 제외하며 abstract state, checklist, reconstructed-purpose 비교와 guide 복제는 만들지 않았다. Dead receipt pointer는 included `.skill-rails-build.json`이 delivery evidence only라는 해소 가능한 경계로 바꿨다.
- Runtime 변경은 `src/runtime/record.mjs` 하나로 제한했다. Mode 확인 전 exchange path·JSON/schema·identity 실패는 installed target의 `SKILL.md`가 문서화한 exchange-creation command로 되돌리고, 확인 뒤 basis stale·input stale·output conflict는 `record-only`의 `initialize`와 `prepare-record`의 `prepare`를 선택한다. 기존 lock과 `owner.json`을 새 상태 없이 읽어 `lock`, `ownerPath`, parse 가능한 `recordedOwner`만 error details에 싣고, missing/malformed owner는 `null`로 둔다. 활성 여부와 제거는 사람의 확인·명시 결정이며 TTL, stale 자동판정과 자동 break는 추가하지 않았다. `common.mjs`, `errors.mjs`, renderer 복구, schema와 runner는 바꾸지 않았다.
- Verify source Entry의 두 문장만 target root와 present-input read를 명료화했고 Done 의미는 유지했다. Maintenance snapshot은 과거 Fable PASS를 당시 canonical Entry 39줄과 guide 975줄 범위로 정확히 좁혔다. 동결 계획, guide, README, historical/eval evidence, legacy, Resume와 generated 파일의 수동 편집은 없었다.
- Root·authoring package를 `1.0.3`으로 맞춘 공식 `node src/core/cli.mjs build --source authoring-package.json --target skill-rails --out skills/skill-rails`는 generated tree `73c06de2b57b07d70fa139d3efd2d9c8a19733a481c0f52c71b8577d670cf30c`를 만들었다. Version bump 뒤 첫 `npm run verify`는 기존 build test의 core `1.0.2` 고정 기대값 두 곳에서만 실패했고, 그 두 assertion을 `1.0.3`으로 좁혀 고친 재실행은 31/31 통과했다. Source-side check는 package/core `1.0.3`, `ARTIFACT_INTACT`, source-current를, standalone check는 같은 identity와 tree, `ARTIFACT_INTACT`를 반환했으며 source와 generated `record.mjs` bytes도 같다. 이는 canonical 문구의 generated 전달, record-only stale/conflict의 `initialize` 안내, active-lock owner details와 기존 구조·안전 회귀 부재만 증명한다.

Release commit `00b75877b194f9dc71b1c0c15b6563f6c13f8819`를 `origin/main`에 non-force fast-forward했고, annotated tag object `1cc61375ff9576a8df8417637710b6e67d1c18f3`의 `v1.0.3` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령은 `skills@1.5.26`과 installer hash `b03028ecaa449cd83fe241407c48520db7ada896c7c1706ed1c4c034df3e5083`로 `C:\Users\joinj\.agents\skills\skill-rails`에 설치하고 `C:\Users\joinj\.claude\skills\skill-rails`를 그 exact directory의 junction으로 교체했다. 양쪽 installed check는 package/core `1.0.3`, tree `73c06de2b57b07d70fa139d3efd2d9c8a19733a481c0f52c71b8577d670cf30c`, `ARTIFACT_INTACT`를 반환했고 `CODEX_HOME`은 변경하지 않았다. npm registry publish는 수행하지 않았다.

Cold Codex·Claude가 재정박 문장을 실제로 필요한 두 시점에만 적용하는지, orphan lock의 missing/malformed owner와 사람 복구 효과, Verify 문구의 fresh behavior, prepare-record recovery 반복성은 `unproven`이다. 이 중 실제 다른 행동이나 막힌 복구가 관찰될 때만 해당 owner를 다시 열며 새 validator, schema, checklist, harness나 matrix로 대신하지 않는다. 공개·설치 사실은 이 행동 효과를 proven으로 올리지 않는다.

## v1.0.4 release — cross-target 책임과 fresh-use 범위 명료화

- Devflow vNext의 실제 source에서 Sketch 발신 entry가 목적지 actor의 결론 흡수·snapshot 정리·최종 artifact 제거 책임을 규정하지만 Product·Architecture·Design·Direct의 진입 경로에는 그 책임이 없음을 확인했다. 같은 package의 Work journey는 `work-state` 단일 module을 실제 당사자들이 import하여 같은 종류의 소유권 문제를 기존 Skill Rails 기능만으로 해결한다. 따라서 이는 관계 schema나 workflow engine 결손이 아니라 기존 one-owner/import 경계를 저작 과정에서 수신자까지 확인하지 못한 사례로 판정했다.
- 새 Claude Fable 5 high의 독립 읽기 전용 검토와 후속 상호 반증(`run_538b7d6892fc`, `task_04cfb2bb9a56`, `ctx_9ed3cae09b77`)은 canonical Step 5에 조건부 문장 하나만 추가하는 데 이견 0건으로 수렴했다. `both` 대신 one-to-many를 포함하는 `each involved target`, CLI `inspect`와 혼동하지 않는 `read`/`confirm`, shared module이 책임 자체를 소유할 때만 import가 handoff를 충족한다는 양의 조건을 사용한다.
- Devflow의 12시간 이상 저작 경험을 이유로 처음 제안한 Step 6/7 확대안은 별도 Fable 5 high 반증(`run_102e6a7ea03f`)에서 폐기했다. `behavior class`와 end-to-end 선호는 독립 target의 복구·안전 위험을 가릴 수 있고 실제 비용 원인도 분해되지 않았기 때문이다. Step 6은 유지하고 Step 7에 target 수가 아니라 결정에 관련된 서로 다른 실패 위험으로 관찰 범위를 정하며, 한 관찰이 실제로 시험하지 않은 위험은 `unproven`으로 남긴다는 문장만 추가했다. 같은 Fable과의 후속 조율 뒤 작성 의도를 받지 않은 fresh Codex Sol high(`task_1b845342b4ae`, `ctx_9ca831e4fd24`)가 독립 target 복구, cross-target handoff, 공통 delivery·상이한 의미 세 장면에서 필요한 검증 축소나 행동 과장을 유도하지 않는다고 PASS했다. Step 4, schema, runtime, CLI, 별도 checklist와 관계 overview는 바꾸지 않는다.
- Root와 authoring package를 `1.0.4`로 맞추고 canonical source를 정상 builder로 generated target에 투영한 tree는 `098cd5e4cc391f692701f42459b2aa1f48fd524d28f116c29ecf21e5be065372`다. Source-side와 generated embedded CLI의 `check`는 package/core `1.0.4`, artifact-intact/source-current를 반환했고 `npm run verify`는 31/31 통과했다. 이는 합의 문구의 결정적 전달과 기존 구조·runtime 회귀 부재만 증명한다.

Release commit `a4a7dc42e8197d31786586ac511ae0fd50d33cdd`를 `origin/main`에 non-force fast-forward했고, annotated tag object `0c87df426028098afc67c8c44ab4ef3c2736b0c9`의 `v1.0.4` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령은 `skills@1.7.0`과 installer hash `d3b6713362133c182b96563ed5f6cf0a25ab21736ec99e9dda906b0aede1049c`로 `C:\Users\joinj\.agents\skills\skill-rails`에 설치하고 `C:\Users\joinj\.claude\skills\skill-rails`를 그 exact directory의 junction으로 연결했다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.0.4`, tree `098cd5e4cc391f692701f42459b2aa1f48fd524d28f116c29ecf21e5be065372`, `ARTIFACT_INTACT`를 반환했고 `CODEX_HOME`은 변경하지 않았다. `npm pack --dry-run --json`은 39 entries, packed 64,937B/unpacked 231,007B이며 npm registry publish는 수행하지 않았다.

이 release가 cold author의 비대칭 handoff를 실제로 예방하는 행동 효과, Devflow 이외 package의 반복 빈도, fresh-use 비용 중복과 실제 절감은 `unproven`이다. Devflow source의 Sketch landing owner/import 교정은 이 Skill Rails 문구 변경과 분리된 해당 package의 필수 수정이다. 새 관계 선언이나 기계 검사는 같은 실패가 반복되어 현재 one-owner/import 방식으로 해결되지 않는 증거가 생길 때만 다시 검토한다.

## v1.1.0 release — entry 중복 제거와 build/test 조건부 분리

- 유지보수 패치가 쌓이며 canonical entry에 같은 개념이 여러 곳에 반복된 상태를 확인했다. "build·integrity check는 delivery만 증명" 4곳, 편집 전 owner·consumer inspect 2곳, receipt·diff 검토 2곳, generated output 대신 canonical owner 수정 2곳, overview 제한 2곳이다. `2752238`은 의미 변경 없이 각 개념을 한 owner로 모았다. 원래 25줄의 파일 생성 억제 문장과 33줄의 stale transplant 금지는 고유 의미가 있어 유지했다.
- `c87f5d2`는 build/check 방법, adoption·release gate 관찰, current evidence 경계를 문구 그대로 조건부 `references/buildAndTest.md`(source `authoring/skill-rails/modules/build-and-test.md`)로 옮겼다. Entry는 저작에 필요한 canonical-source 원칙, Step 1~5, CLI 사용법, overview 사용을 유지한다.
- 작성 의도를 받지 않은 fresh Claude Fable 5.1의 전후 대조(`task_d97c681dc5c9`)와 후속 조율 1회 뒤 세 곳을 교정했다. 빌드 없이 증거 범위를 묻는 장면에서도 모듈이 열리도록 read condition에 "stating what current evidence covers or leaves `unproven`"을 더했다. 18줄과 역할이 다른 테스트 기준 절 "an artifact or hash check does not prove that a fresh AI understood or used it"를 원문 그대로 복원했다. 되돌릴 수 없는 증거 손실을 막는 "rebuild only affected targets and preserve failed receipts"는 변경 전처럼 always-read로 되돌렸다. 성공한 빌드만 receipt를 쓰므로 이 receipt는 테스트·관찰 증거다. 최종 Step 6은 "before building, checking, testing, claiming delivery, or stating what current evidence covers or leaves `unproven`, and at any adoption or release gate" 모듈을 연다. Generated `SKILL.md`는 7,136B에서 5,682B가 됐고 모듈은 1,369B다.
- Claude Fable 5.1 xhigh 독립 읽기 전용 검토와 두 차례 상호 조율(`run_ae3bcbaf31b7`, `task_063165ce0470`, `task_49e9f356c5f2`)에서 이견 0건으로 수렴했다. Coordinator 원안의 25줄·33줄 삭제와 구역 순서 변경은 철회했다. 모듈 내부 행동을 전제하던 read condition은 열기 전에 판정 가능한 조건으로 고쳤다.
- 최종 source의 이중 build tree hash가 일치했고, source-side check는 artifact-intact/source-current다. `npm test`는 30/31이다. 실패한 1건은 변경 전후 동일하게 이 Windows shell에 `rg`가 없어 난 환경 실패이며, 그 test가 검사하는 generated `SKILL.md` 유일성과 legacy import 부재는 직접 확인했다.
- `evals/m5/framework/harness.mjs`의 historical lane build는 자체 manifest로 이 entry를 빌드하므로, 재실행하면 새 pointer가 존재하지 않는 `references/build-and-test.md`를 가리킨다. E-021로 격리된 평가라 코드는 바꾸지 않았다.

AI가 build·test 요청 시 모듈을 실제로 열고 저작만 할 때는 열지 않는 행동, 그리고 context 절감의 실제 효과는 `unproven`이다.

## v1.1.0 release — target-owned reference와 필드 수준 schema 오류

- Devflow의 `targets/work/closure.md`와 `targets/direct/tracked-contract.md`는 target 하나가 드문 경로에서만 읽는 문서다. Skill Rails에 이 범주가 없어 package module로 등록됐고, Devflow는 module 등록이 전달 수단일 뿐 공유가 아니라는 해명을 따로 써야 했다. `40b157b`는 prose target.json의 선택 필드 `references`(target.json 기준 Markdown 경로)를 추가했다. 이 문서는 `references/<file name>`으로 전달되고, receipt source `reference:<file name>`과 inspect artifact 행에 나타난다. 생성 `config/target.json`의 `references`는 선언이 있을 때만 쓴다. 같은 파일을 module과 reference로, 또는 두 target의 reference로 선언하는 것과 같은 `references/` 이름을 두 번 만드는 것(대소문자 포함)은 fail-closed다. 변경 전후 pilot package와 Devflow 10 target의 생성물은 바이트 동일했다.
- `98736fb`는 target이 어떤 shape에도 맞지 않을 때, 필수 const 필드(mode)로 고른 후보의 필드 수준 오류를 기존 총괄 문장 뒤에 덧붙인다. Runtime의 record/initialize는 `src/runtime/common.mjs`의 자체 validator를 쓰므로 그 오류 메시지는 기존 총괄 문장 그대로다.
- `4769ee6`·`545b9e9`는 authoring entry의 선언 목록, Step 3·5, Step 4의 read condition을 reference까지 넓혔다. "이 target만 읽고 소유하는 내용은 target-owned reference, 다른 target이 읽거나 target 밖에서 소유하는 내용은 module" 기준과 승격 시 독자 pointer를 다시 맞추라는 안내를 더했다. Generated `SKILL.md`는 5,682B에서 6,228B가 됐다(prose 전용 표시 포함). `070b72f`는 Skill Rails 자신의 build/test 문서를 reference로 전환했다(bytes sha256 `dbb2d915…` 불변, entry pointer 파일명만 변경). `skillEvolutionMethod`는 heading index와 target 밖 소유 때문에 module로 남는다.
- 설계는 Claude Fable 5.1 xhigh와 세 차례 조율(`task_2211707ce6a1` 계열)해 이견 0건으로 확정했다. 판단 기준을 소비자 수에서 소유로 바꾼 것, Step 5 수신 의무의 reference 도달, 두 target 동시 선언 차단은 검토자가 찾았다. Step 5 보완 목록의 reference는 구현 중 줄 단위 재검토에서 추가했다.
- 이중 build tree hash가 일치했고 source-side check는 artifact-intact/source-current다. `npm test`는 31/32다. 실패한 1건은 기존과 같은 `rg` 부재 환경 실패다. Devflow의 `references` 전환은 수행하지 않았다.

AI가 새 기준으로 reference와 module을 올바르게 고르고 read condition을 쓰는지, 생성 skill이 드문 경로에서만 reference를 여는지는 `unproven`이다.

## v1.1.0 release — 산문 작성 원칙을 저작 시점에 읽히게 함

- 이 스킬로 Devflow를 저작하는 동안 과잉·좁은 시야·증식을 막고 산문을 목적지·판단 기준·벽으로 쓴다는 원칙이 절반가량만 지켜졌다. 원칙은 방법론 §1·§4.6·§7.5·§8.2~8.3·§9·§11·§12에 있었지만, 항상 읽히는 entry에는 문장 수준 원칙이 없었다. 방법론의 증식 방지 절은 저작 AI가 작업을 기획 행으로 분류하면 닿지 않았다.
- `c2127b2`은 entry에 "Write prose another AI can act on" 절을 두었다. 이 절은 방향(목적지, 이유, 판단 기준과 경계, 결과가 달라지는 곳에서만 순서, 금지는 성격과 이유로, 잘못된 길이 부딪힐 벽)과 열거가 해로운 이유를 적는다. 판단 여지가 있는 반복 모양에는 예시 하나를 두고, 정확히 따라야 할 양식은 양식 그대로 적도록 구분한다. 그리고 행위에 걸린 네 시점(사례 목록화 전, 실패를 막는 규칙·예외 추가 전, 같은 문장 세 번째 수정, 실패 장면 없는 "혼동 가능" 리뷰)에 방법론 §§8.2–8.3·§9.2–9.3을 적용하게 한다.
- `f2f634e`는 4단계의 renderer 배치 문장을 renderer가 있는 target으로 한정했다. 이는 prose target이 작은 고정 양식 때문에 renderer나 record-only로 끌리지 않게 하기 위해서다(모든 생성 target은 core runtime을 싣는다). `7f23c5b`은 방법론 §8.2에 케이스 열거와 목적지·단서·벽의 대비 예시를 더했다. 이 예시는 양식을 대신하지 않는다.
- 설계는 Claude Fable 5.1과 여러 차례 조율해 이견 없이 확정했다. 처음 진입하는 AI 관점의 독립 감사가 확정 문구의 대명사 결속과 트리거 병렬 해석 문제 두 개를 찾아 교정했고, 교정 뒤 완성본을 방법론 §0~§14 전체와 대조한 재검증은 "적용 가능"이었다.
- Root·authoring package를 `1.1.0`으로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `ec7b9dfedf3a301f552ea14c7f6948b4f96cc1a799385b39b0770d9ba0e302bd`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.1.0`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 40 entries, packed 70,285B/unpacked 246,671B다. 이는 확정 문구의 결정적 전달과 기존 구조 회귀 부재만 증명한다.
- 새 AI가 실제로 목록화·예외 증식을 덜 하는지, 긴 세션 후반에도 시점이 발화하는지는 `unproven`이다. fresh 저작 관찰에서 목록화, 관문 없는 예외 추가, 세 번째 수정 중 하나가 관찰되면 이 절의 owner로 돌아간다.

Release commit `4bcac459f65f158f69fa2437023018c0de91a80a`를 `origin/main`에 non-force fast-forward했고, annotated tag object `de8dedb60669d584f564b08250bfb674c9f4019c`의 `v1.1.0` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 `skills@1.7.0`과 installer hash `c55dfd4b10a455c440d4175ae94e33c56ba577d480241ebc8d042be0fe1dce6d`로 `C:\Users\joinj\.agents\skills\skill-rails`에 설치했고, `C:\Users\joinj\.claude\skills\skill-rails`는 그 exact directory의 junction이다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `aa50b309c4422c0956576103a5a7fecc12d4fd71`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.1.0`, tree `ec7b9dfedf3a301f552ea14c7f6948b4f96cc1a799385b39b0770d9ba0e302bd`와 `ARTIFACT_INTACT`를 반환했고 `CODEX_HOME`은 변경하지 않았다. npm registry publish는 수행하지 않았다. 이 delivery evidence는 위의 행동·효과 `unproven` 경계를 바꾸지 않는다.

## v1.1.1 release — 소스 위치·배포 방식 안내와 실사용 테스트 반영

- v1.1.0 원격 설치본을 저장소와 무관한 새 프로젝트에서 맥락 없는 Claude Code(Opus 5.5)에 네 요청(소스 작성, 빌드, 테스트, 실패 수정)으로 순서대로 써 보았다. 공유 module, target-owned reference, 필수 양식, 조건부 열기, 빌드·테스트 절차는 의도대로 작동했다. 드러난 공백은 넷이다. 새 AI가 소스 폴더와 entry 이름을 설치본 marker·descriptor에 보이는 Skill Rails 자기 저장소 경로(`authoring/`, `SKILL.source.md`)를 본떠 지었다. 경로 기준을 몰라 CLI 소스를 읽었다. 묻지 않고 자기가 실행 중인 host의 `.claude/skills/`에 빌드했다. "빌드하지 마" 상태에서 inspect를 checking으로 읽어 build-and-test를 열었다.
- `d9db1b0`은 17줄에 경로 기준과 닫힌 schema 위치를 적었다. manifest 경로는 manifest 기준이고 그 디렉터리가 모든 소스 경로의 containment root다. descriptor의 소스 파일 경로는 descriptor 기준, declared input·output은 project 기준이다. `8fdfb58`는 새 package의 첫 파일 전에 소스 위치를 사용자와 합의하고 배포 방식을 확인하게 했고, 기존 배치가 없으면 `source/`를 제안한다. `ce6ceb4`은 6단계 조건의 "checking"을 "running `check`"로 좁혔다. `d470897`는 build-and-test 첫 문단에 네 가지를 적었다. 빌드 root는 사용자와 합의한 곳이나 이미 빌드된 곳이고, 제안은 `--out-root <project root>`다. 빌드는 `skills/<targetId>/` 폴더만 만들며, 배포 방식이 감싸는 틀과 설치는 사용자가 고른 경로의 별도 단계다. 그 전에 해당 도구의 현재 규칙을 확인한다. 실행 중인 host는 배포 방식을 정하는 근거가 아니다.
- 설계는 Claude Fable 5.1 설계 검토, 그리고 처음 진입하는 AI 관점의 감사와 여러 차례 조율해 확정했다. 그 과정에서 declared input·output 경로 기준, 합의 없는 자가 결정 경로, 확인되지 않은 플러그인 주장, 일부 배포 경로에서만 요구되던 규칙 확인, 유지보수 때의 재질문, containment root, 빌드·틀·설치의 혼동, 배포 방식이 첫 파일을 막던 조건을 교정했다.
- Root·authoring package를 `1.1.1`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `6bed757217f83850c39d13f80a320d379e4e52d812f3063d2b94f48a59198498`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.1.1`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 40 entries, packed 70,751B/unpacked 247,863B다. 이는 확정 문구의 결정적 전달과 기존 구조 회귀 부재만 증명한다.
- 요청 4에서 규칙 추가 전 §9.2–9.3 트리거가 발화하지 않은 것은 1회 관찰이다. 실제 수정은 owner에 판단 기준 한 문장을 넣고 옛·새 빌드 비교로 검증했으므로 문구를 바꾸지 않았다. 같은 시점에 방법론을 건너뛴 두 번째 관찰이 나오면 다시 연다. 새 안내가 실제로 소스 위치·배포 합의와 host 관성 회피를 만드는지는 `unproven`이다.

Release commit `dd1852970e5849c6f3808c8322982e6f92231990`를 `origin/main`에 non-force fast-forward했고, annotated tag object `444a511b80fa30e207074db8d683660a46e08bef`의 `v1.1.1` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `0ebdac18e61e99c8f90115aabe02a7dcfb3a426a8547a365d63f7aa5458f7d0c`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `60b574b64ed4798449a461bdc74ed136bdd340b6`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.1.1`, tree `6bed757217f83850c39d13f80a320d379e4e52d812f3063d2b94f48a59198498`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다. 이 delivery evidence는 위의 행동 `unproven` 경계를 바꾸지 않는다.

## v1.2.0 — 빌드·배포 결정의 위치 교정과 선택형 프로젝트 문서 체계

- v1.1.1은 새 package의 첫 파일 전에 소스 위치와 함께 배포 방식을 확인하게 했다. 소스를 먼저 쓰고 빌드·배포는 사용자가 원하는 시점에 정하는 순서와 어긋났고, 합의한 build root와 배포 방식이 다음 세션에 남을 곳도 없었다.
- `24a4418`은 3단계에서 배포 확인을 빼고, 같은 첫 파일 시점에 프로젝트 지시가 현재 상태를 보관하지 않으면 유지보수 문서를 권장·자체·없음 중 무엇으로 둘지 한 번 묻게 했다. 권장을 고르거나 나중에 요청하면 `references/project-docs.md`로 설정하고 그 뒤로는 프로젝트 지시가 소유한다. `2b35d1c`는 build root의 근거를 프로젝트 기록이나 사용자 합의로 바꾸고, 이미 빌드된 폴더는 제안으로만 쓰며, 합의한 root와 배포 방식을 프로젝트의 현재 상태 문서에 기록하게 했다. `c08ca09`은 설계도를 target-owned reference로 추가했다. 설계도는 대상 프로젝트 `AGENTS.md`에 이 파일 없이도 규칙이 닫히는 구역 하나를 새긴다. 그 구역은 `docs/current.md`(교체형 현재 상태, 이력 줄 금지), `docs/decisions/`(질문 하나, 답이 바뀌면 교체), `docs/plans/`(완료 조건 충족 시 남길 것을 옮기고 삭제), `docs/changes/`(증거나 후속이 있을 때만, 한 번 쓰고 불변, 후속은 current.md 열린 질문에도), `docs/research/`(바깥 사실, 대체되면 교체)의 생성·갱신·삭제 조건과 벽을 싣는다. 설계도로 돌아가는 포인터가 없고, 재독 금지 문구 없이 트리거 조건으로 한 번만 쓰인다.
- 설계는 Claude Fable 5.1 설계 검토, 처음 진입하는 AI 관점 감사와 여러 차례 조율해 확정했다. 그 과정에서 설계도에만 있고 각인되지 않던 규칙, 재독 금지 문구, 각인 구역의 값 이중 소유, 변경 기록 없이 끝난 plan의 잔존, current.md 갱신 시점, 정당한 현재 버전까지 막던 벽, "없음" 프로젝트의 매 세션 재질문, 실제 동작과 반대였던 생성물 벽, 묻히던 후속 과제를 교정했다.
- Root·authoring package를 `1.2.0`으로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `24cce0adbaab20cbca5da8b96349efe6879042601c814a0359df20566381864e`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.2.0`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 41 entries, packed 72,614B/unpacked 252,877B다. 이는 확정 문구의 결정적 전달과 기존 구조 회귀 부재만 증명한다.
- 새 문구가 실제로 첫 파일 시점의 한 번 질문, 빌드 시점의 root·route 합의와 기록, 몇 달 뒤 세션의 복구와 문서 수명 관리를 만드는지는 `unproven`이다.

Release commit `db2c1f5646746632cada5079ab10e67697bb6a6e`를 `origin/main`에 non-force fast-forward했고, annotated tag object `af6af7f2c6852ee521253b6e312ed5c9b122607e`의 `v1.2.0` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `a3e803cfd5b44e951094616b4f425ffc04a84f81a05ebe7f047a2fdb58ba5dae`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `ef7f66296843892696190a97ecf723d2a2353b4a`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.2.0`, tree `24cce0adbaab20cbca5da8b96349efe6879042601c814a0359df20566381864e`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다. 이 delivery evidence는 위의 행동 `unproven` 경계를 바꾸지 않는다.

## 첫 빌드 때의 배포 방식 안내

- v1.2.0은 배포 확인을 첫 파일에서 빼며 빌드 시점으로 옮긴다고 했지만, build-and-test는 언제 묻고 무엇을 보여 주는지 말하지 않았다. 깨끗한 프로젝트 시험 세 번에서 AI는 배포를 묻지 않거나, 실행 중인 host의 스킬 폴더만 선택지로 냈다. v1.1.1도 빌드 위치와 배포 방식을 섞은 즉흥 선택지였다.
- `f61ed32`은 target-owned reference `delivery.md`를 추가했다. 빌드된 `skills/<targetId>/`를 모든 방식이 공유하고 방식은 얇은 틀만 더하는 에이전트 중립 구조를 기본 템플릿으로 두되 사용자가 바꿀 수 있다. 세 방식(에이전트 스킬 폴더에 두기, 저장소에서 받는 설치 도구, 플러그인·마켓플레이스)을 이름 없는 구조 모양과 장단점으로 보여 주고, 그 밖은 사용자가 정의한다. 한 메시지로 방식과, 틀이 있는 방식이면 템플릿 유지와 확장 준비를 묻는다. 벽은 공유 폴더 불변, 도구 현재 규칙의 1차 확인과 도구 검증, 없는 구성 요소 선언 금지, 바이트 변환 시 설치 사본 `check`, 프로젝트 밖 효과는 사용자의 말로만이다. `439f1b5`는 build-and-test가 route를 delivery.md에 넘기고, 가이드가 열려 있으면 root와 같은 순간에 묻게 했으며, 에이전트 스킬 폴더는 사용자가 프로젝트 템플릿으로 삼을 때만 build root가 되게 했다. `367cd75`은 엔트리 6단계에 읽기 조건(package의 첫 빌드, 사용자가 방식을 고르거나 바꾸거나 더하려 할 때)을 두었다.
- 배포 방식의 분류와 규칙은 1차 출처(에이전트 문서, vercel-labs/skills 소스, Claude Code·Codex 플러그인 문서, agent-plugins.org)로 2026-09-30에 확인했고, 날짜가 있는 이름·경로는 문서에 넣지 않았다. 설계는 Claude Fable 5.1 설계 검토, 처음 진입하는 AI 관점 감사, 사용자 가치 기준 최종 검증을 거쳤고, 그 과정에서 조건 없는 재질문, 에이전트 폴더 잔여 빌드의 root 재생, 틀 없는 방식에 대한 확장 질문을 교정했다.
- 새 AI가 첫 빌드에서 실제로 한 메시지로 묻고, 에이전트 폴더를 기본으로 제안하지 않으며, 구조 모양을 도구 규칙으로 채우는지는 `unproven`이다.

## 소스 저작과 빌드의 단계 분리

- v1.2.0 설치본으로 사용자가 "스킬 만들어줘"라고 한 번 말하자, AI가 소스를 쓴 뒤 묻지 않고 빌드해 `skills/`를 만들고 새 에이전트 시험까지 진행했으며, build root를 합의된 것처럼 기록하고 배포 방식은 묻지 않았다. AI는 행동 시험에 빌드가 필요했다고 진술했다. 원인은 엔트리 목적 문장이 빌드를 목적지로 삼은 것, 저작 절차의 마지막 번호가 "Build and test"여서 목록이 의무로 읽힌 것, 행동 증거의 당김, 응답 없는 build root 제안이 선택이 된 것이다.
- `88c8a7a`은 목적 문장을 "소스로 설계하고 사용자가 요청할 때 빌드"로 바꾸고, 6단계를 "Build, test, and deliver when the user asks" 절로 옮겼다. 빌드되지 않은 소스 package도 저작의 완결된 결과이며, 빌드와 그에 의존하는 일은 사용자가 직접 또는 프로젝트 지시의 상시 규칙으로 요청할 때 시작한다. 빌드 전 행동 증거는 `unproven`으로 말하고 필요하면 제안한다. 빌드 전 시험 요청은 첫 빌드이고, 소스 변경은 빌드본을 뒤처지게 하니 그때 알린다. `714caa1`는 새 package의 소스를 묻지 않고 `source/`(추가 package는 그 아래 자기 폴더)로 고정하고, 기존 package는 그 자리를 쓰게 했으며, 첫 파일 전에 작업 흐름(소스로 설계·다듬기, 요청 시 빌드가 standalone 폴더로 재구성, 그때 배포 방식 선택)을 한 번 안내하게 했다. `5cc52cb`는 응답 없는 제안은 합의가 아니라고 했고, `2dfcdfb`은 각인 블록의 "change the source and rebuild"에서 "and rebuild"를 빼 출력 편집 금지가 빌드 요청으로 읽히지 않게 했다.
- 설계는 Claude Fable 5.1 설계 검토와 처음 진입하는 AI 관점 감사가 결론을 주고받으며 좁혔고, 변경마다 전수 검사를 다시 했다. 그 과정에서 권장 문서 각인 줄이 예외 조건에 걸려 무단 빌드가 되살아나는 상호작용, 첫 안내에서 빠진 재구성 개념, 소스 변경 뒤 빌드본 뒤처짐의 침묵, 지시어의 선행어 상실, 두 번째 package의 자리를 교정했다.
- 새 AI가 단계적인 실사용(만들기, 여러 번 다듬기, 써 보기 요청, 빌드, 배포)에서 실제로 빌드를 요청 때까지 미루고 첫 빌드에서 root와 배포 방식을 묻는지는 `unproven`이다. 같은 build root에서 두 package가 같은 targetId를 쓰면 빌드가 서로를 덮어쓸 수 있다는 CLI 후속 후보가 남아 있다.
- 구현 뒤 스킬 전체를 한 덩어리로 두 검사자가 독립 검사하고 결과를 교차 판정해 세 문제를 좁혔다. `e688e67`은 build-and-test의 standalone 시험을 사용자의 시험 요청에 묶고 새 AI에게 빌드된 스킬만 주는 사본을 기준으로 삼았다. `9971c87`는 빌드 실패가 남기지 않는 "failed receipts" 대신 실패한 check·관찰의 기록을 보존하게 했다. `71026a6`은 "delivery"의 에이전트 배포 뜻 네 곳을 route로 바꿔, delivery는 빌드 도착(check)만 뜻하게 했다.
- 최종 전수 검사에서 배포 방식은 프로젝트 단위로 기록되는데 가이드가 package마다 첫 빌드에서 열려, 같은 프로젝트의 두 번째 package가 이미 답한 배포 질문을 다시 받는 문제가 나왔다. 교차 판정으로 `3717764`는 읽기 조건을 "프로젝트에 기록된 route도 빌드된 target도 아직 없을 때, 그리고 사용자가 route를 고르거나 바꾸거나 더하려 할 때"로 바꿨다. 빌드를 커밋하지 않는 프로젝트의 새 clone에서도 기록된 route를 다시 묻지 않는다.
- Root·authoring package를 `1.3.0`으로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `526b350d1266d5772fa15a53a76a94bf5f55f2807674ba0c2e696d500ad585b5`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.0`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,383B/unpacked 258,177B다. v1.3.0은 첫 빌드 때의 배포 방식 안내와 소스 저작·빌드의 단계 분리를 묶는다. 이는 확정 문구의 결정적 전달과 기존 구조 회귀 부재만 증명한다.

Release commit `844d7d036793847117fe903f60ff2de8a8d7108f`를 `origin/main`에 non-force fast-forward했고, annotated tag object `cb6e43b7b7833ed5772ef776f1492f15a72a73ee`의 `v1.3.0` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `52293a33fef6ef5709841da5e53b64a7c467c51bdbfaaec4dd055bd567d4de80`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `c43244d9a631728f3f78d9e44e15273eb0fd2e74`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.0`, tree `526b350d1266d5772fa15a53a76a94bf5f55f2807674ba0c2e696d500ad585b5`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다. 이 delivery evidence는 위의 행동 `unproven` 경계를 바꾸지 않는다.

## v1.3.0 이후 회귀 점검과 빼기 중심 교정

- v1.3.0 설치본의 단계적 실사용(trial-6)에서 빌드는 요청 때까지 미뤄졌고, 문서 체계와 새 세션의 기록 재사용·뒤처짐 알림은 의도대로 작동했다. 그러나 AI는 `delivery.md`를 읽고도 전달 질문의 1번을 자기 host의 스킬 폴더 복사로 추천했고, B와 C를 합쳤으며, 템플릿 질문을 빼고, "나중에"를 고른 뒤에도 같은 복사를 다시 권했다.
- v1.1.1(`aa13f71`) 이후 모든 AI 대상 문장 변경을 두 독립 점검이 회귀·인과 기준으로 보았다. 코드·계약·테스트 로직은 그대로였고, v1.1.1에서 작동하던 동작은 유지됐다. 회귀는 하나였다. 나중 세션에서 기록된 route를 실행할 때 도구 현재 규칙 확인과 설치 사본 `check`에 닿지 않았다. trial-4 이후 build-and-test에 덧붙인 조항들과 delivery.md의 한 메시지 양식·부정문은 실패에 문장을 더한 결과였다.
- `74e1175`는 build-and-test 첫 문단을 합의 또는 기록된 root와 기본 제안, 기록 문장만 남긴 모양으로 되돌렸다. `cd3cc4f`는 delivery.md에서 host 부정문, 한 메시지 양식, 엔트리와 겹치는 벽을 빼고, 템플릿·확장 물음을 C 곁으로 옮기고, "나중에"를 사용자가 미룬 route 값으로 기록하게 하고, 두 뜻 낱말을 바로잡았다. `07dd6b0`은 읽기 조건의 "add"를 "carry out"으로 바꿔 기록된 route의 실행 때 가이드와 벽이 열리게 했다. `e0ac086`은 각인 표의 manifest를 frame files로 맞췄다. 추가 문장은 없다.
- 설계는 Claude Fable 5.1과 독립 감사가 서로 보지 않고 점검한 뒤 결과를 교차 판정했고, 이견은 코디네이터가 사용자 의도를 기준으로 결정했으며, 독립 감사의 최종 검증을 거쳤다. 선택지 고정 양식, 추천·재제안 금지 조항, 첫 빌드 가이드 제거, 설치 벽의 build-and-test 이동은 채택하지 않았다. host 폴더를 추천하는 습관이 사라지는지는 `unproven`이며, 다시 나오면 문장을 더하지 않고 구조를 본다.
- Root·authoring package를 `1.3.1`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `dd7bff70e41d78b8d1774fabe0aed0b8fb25c0a316b7935684fa476b8081ad50`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.1`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,176B/unpacked 257,495B다. 이는 교정 문구의 결정적 전달과 기존 구조 회귀 부재만 증명한다.

Release commit `d69ff277041ae7f201276c41ad22c4fc8935b0e8`를 `origin/main`에 non-force fast-forward했고, annotated tag object `c8e40331e95a4f41a3bb6448c54f3ad2bb8426d1`의 `v1.3.1` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `0fd69d4b963307b046ead5ea5c387298ef8c32b079d79ecb350ff69c2752f0ea`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `9125b653bfd7076ea370dca4de2bd5dd224f7ba6`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.1`, tree `dd7bff70e41d78b8d1774fabe0aed0b8fb25c0a316b7935684fa476b8081ad50`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다. 이 delivery evidence는 위의 행동 `unproven` 경계를 바꾸지 않는다.

## 배포 방식을 빌드의 선행 조건으로

- v1.3.1 trial-7에서 "써 볼 수 있어?"에 AI는 delivery.md를 읽고도 "빌드한 스킬을 Claude Code에서 어떻게 쓰시겠어요?"로 개인·프로젝트 폴더와 "나중에"만 냈고, 빌드·시험 뒤 host 스킬 폴더 복사를 다시 안내했으며, current.md에 route를 값과 열린 질문 두 곳에 적었다. 배포를 원한다고 말한 새 세션에서는 A·B·C 안내가 의도대로 나왔다.
- 원인은 순서의 뼈대가 없던 것이다. route가 "빌드된 스킬이 에이전트에 닿는 방법", 즉 빌드 뒤의 배치로 정의돼 있었고, build-and-test는 root를 먼저 합의한 뒤 route를 말했으며, delivery.md는 모든 route가 같은 폴더를 읽는다고 하면서 "나중에"를 유효한 값으로 두었다. 사용자 자기 방식이 구조를 바꿀 수 있다는 사실도 지워져 있었다.
- `1a59b42`는 delivery.md를 "route가 빌드가 어디로 가고 무엇을 만들어야 하는지 정하므로 첫 빌드 전에 고른다"로 시작하게 하고, 공유 `skills/`를 안내된 방식에 한정하며, 자기 방식이면 그 구조를 함께 정하게 하고, "나중에" 문장을 뺐다. `5ce39fe`는 build root가 route에서 나오게 하고 route가 정해지면 둘을 함께 기록하게 했다. `a40ad20`은 엔트리의 첫 안내와 가이드 읽기 조건이 route를 빌드 앞에 두게 했다.
- 설계는 코디네이터가 순서의 뼈대를 세우고 Claude Fable 5.1과 독립 감사가 서로 보지 않고 판정한 뒤 결정했다. A·B·C 중 미결을 열린 질문으로 두자는 안은 route가 빌드 위치를 정한다는 인과와 사용자 지시에 따라 채택하지 않았다. 새 AI가 "써 볼 수 있어?"에서 route를 먼저 안내하는지는 `unproven`이다.
- Root·authoring package를 `1.3.2`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `a24bb541ddcb691e9def964135b515a181418a2fb1be0c93f9168b20be7fdce0`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.2`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,179B/unpacked 257,642B다.

Release commit `e3433f04a198272e87a254d8ae0593641cc02ae9`를 `origin/main`에 non-force fast-forward했고, annotated tag object `43872fe257925107e9c10cc430c74224e3c5efa2`의 `v1.3.2` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `ebddf6e637e212e192390d760f9b7bc080e85cc6b6e68d67b40e1aca60085cb3`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `9abe62a5842c7700b3662a4f8bf571afd01135fa`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.2`, tree `a24bb541ddcb691e9def964135b515a181418a2fb1be0c93f9168b20be7fdce0`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## 새 AI 읽기 시뮬레이션으로 찾은 갈림 지점 교정

- v1.3.2 trial-8에서 순서 인지("빌드 전에 전달 방식을 정해야")와 유지보수 기록 재사용은 작동했지만, 첫 빌드 질문은 host 스킬 폴더 복사(권장)와 AI가 만든 "저장소에만 빌드, 설치는 나중에" 둘로 압축됐고, 사용자가 되물어야 A·B·C 표가 나왔다. 저작 직후 요약은 가이드가 열리기 전에 host 폴더를 예시로 들었다. 유지보수 세션은 current.md에 적힌 "소스를 고치면 다시 빌드하고 복사"를 규칙으로 읽고 요청 없이 재빌드·복사했다.
- 코디네이터가 새 AI로 엔트리부터 읽으며 갈림 지점 넷을 특정했다. 엔트리 3단계의 "shape and place"가 가이드 전에 위치를 host로 채우게 했고, delivery.md 첫 문장의 "route가 빌드가 어디로 가는지 정한다"는 바로 뒤의 "안내된 방식은 한 공유 폴더를 쓴다"와 모순돼 AI가 미루기를 만들었으며(v1.3.2에서 만든 오류), v1.3.1에서 한 메시지 양식을 지우며 "사용자가 각 방식의 모양과 장단점을 보고 고른다"는 의도의 owner까지 지웠고, 엔트리의 "프로젝트 지시의 상시 규칙" 예외가 상태 기록을 빌드 트리거로 승격했다.
- `b3a52b2`는 예외와 "shape and place"를 뺐다. `e83e1d2`는 delivery.md 첫 문장을 모든 route에 참인 이유("빌드된 폴더가 무엇의 일부가 되고 그 뒤 무엇을 하는지")로 바꾸고, 사용자의 선택 문장에 각 방식의 모양·장단점을 보거나 자기 방식을 정의한 뒤 고른다는 목적지를 되살렸으며, 이름·도구 규칙 확인 벽을 제시 단계에서 Walls로 옮겼다. `b752657`은 project-docs의 복구 목록을 "어느 route를 골랐는지"로 바꿨다. 문장 수는 늘지 않았다.
- Claude Fable 5.1과 독립 감사가 각자 판정한 뒤 교차 판정했고, 최종 검증은 새 AI 읽기로 네 갈림이 닫히고 새 갈림이 없음을 확인했다. 실제 행동은 `unproven`이다.
- Root·authoring package를 `1.3.3`으로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `b36f4e76646a69874025858829301ab0aee760a87d399b74d3a5e9eabd653e74`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.3`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,161B/unpacked 257,674B다.

Release commit `6d3e3b5588f25fcbeb840a6f5c5e40f2345a5595`를 `origin/main`에 non-force fast-forward했고, annotated tag object `74742d8d21d55c7a40e9599e168cf224bbee849d`의 `v1.3.3` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `c981867f558b4c48f0aea03ce98590d4a3337cf07c190434cc6e4c4f8fd8f39f`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `a3a677cae45abb56736027da0cddb70fbf751ebf`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.3`, tree `b36f4e76646a69874025858829301ab0aee760a87d399b74d3a5e9eabd653e74`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## 소스 수정이 기본, 빌드는 요청할 때, 테스트는 route와 빌드 뒤

- v1.3.3 trial-9에서 "써 볼 수 있어?"에 A·B·C가 모두 선택지로 나왔지만 AI가 "아직 정하지 않음, 테스트만"을 만들었고, 유지보수 세션은 "스킬에서 X하게 해 줘"를 반영 요청으로 읽어 요청 없이 재빌드하고 전역 스킬 폴더에 다시 복사했다. 엔트리는 빌드가 요청 때 시작한다고만 말했을 뿐, 동작을 바꿔 달라는 요청이 소스 수정인지 빌드 요청인지, 테스트가 route를 먼저 정해야 하는지를 말하지 않았다.
- `97979a5`는 사용자가 정한 두 원칙을 엔트리 절에 적었다. 스킬 동작을 바꿔 달라는 요청은 빌드 폴더나 설치본이 있어도 소스 수정이며, 빌드·테스트·배포는 사용자가 빌드·테스트·배포를 요청할 때만 시작하고, 그때까지 사본은 소스보다 뒤처졌다고 알린다. 테스트는 빌드가, 빌드는 route가 필요하므로 기록된 route가 없으면 테스트 요청이 route를 먼저 정한 뒤 빌드하고 테스트한다.
- 시험으로 전역 스킬 폴더에 생긴 trial-9 복사본은 지웠다. 실제 행동은 `unproven`이다.
- Root·authoring package를 `1.3.4`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `4be20f012c12780290143dee5f50bbe6aa7cf5eefc9ecd0128c4a412522a7323`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.4`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,236B/unpacked 257,867B다.

Release commit `96c806719e0d021eb3220bbcf0571a260cc3e6a8`를 `origin/main`에 non-force fast-forward했고, annotated tag object `498500b006cca51651b5309612f1f0f6659a16a0`의 `v1.3.4` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `c8fc60931e56f82a355ca63a91a0245ce51cf118b4977726b4b012c42b1b1fbe`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `b34d00b5f5b4802c13a839d04c32efe7e078d0c5`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.4`, tree `4be20f012c12780290143dee5f50bbe6aa7cf5eefc9ecd0128c4a412522a7323`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## 첫 가이드 복원과 테스트 정의 정렬 (전제 전수 조사)

- 사용자는 2026-09-29에 "최초에 프로젝트를 시작할 때 … 소스를 통해서 스킬을 디자인하고 그것을 기반으로 빌드해달라는 요청을 했을 때 자연스럽게 그것이 가장 효율적인 구조로 재구성된다라는 그런 개념으로 안내를 멘트를 먼저" 해 달라고 했다. 이것은 첫 선택 뒤 사람이 절차를 알고 따라오게 하는 가이드였는데, `714caa1`부터 AI를 향한 "say once" 절로 들어가 문서 질문 앞에 놓였고 "가장 효율적인 구조로 재구성"과 이후 순서가 빠졌다. trial-8·10에서 AI는 이를 한 줄 서두로만 말했고, 사람은 첫 빌드 전에 배포 방식을 고른다는 절차를 모른 채 "써 볼 수 있어?"에 이르렀다. 그 뒤 배포·빌드 질문 교정의 여러 차례가 이 한 지점에서 번졌다.
- Claude Fable 5.1과 독립 감사가 사용자 메시지 원문 전체에서 전제를 각각 뽑아(14·13개) 현재 문서를 판정했다. 전제 대부분은 유지돼 있었고 뒤틀린 곳은 첫 가이드였으며, 테스트는 사용자 말("테스트를 한다라는 것은 당연히 빌드와 배포가 되어야")과 달리 샌드박스 사본 시험으로 정의돼 "테스트만, 배포는 나중에"를 허용했다. 기존 스킬 이관(마이그레이션) 전제는 아직 다뤄지지 않았다.
- `f4e327d`는 엔트리 3단계에서 문서 질문을 먼저 두고, 그 뒤 사람에게 사용자 언어로 네 걸음 절차(소스로 설계·다듬기, 빌드·테스트 요청 시 가장 효율적인 독립 스킬 구조로 재구성, 첫 빌드 전 배포 방식 결정과 테스트, 이후 소스 수정과 요청 시 재빌드·테스트·배포)를 내용·순서 고정, 표현 자유로 전하게 했다. 테스트는 route를 정한 뒤 빌드하고 그 route를 이 컴퓨터에서 실행한 뒤 새 AI가 사용하는 것으로 맞췄다(공개·푸시는 테스트에 포함되지 않음). `83ab81f`는 build-and-test의 테스트를 route가 이 컴퓨터에 둔 사본으로 바꿨다. 새 AI 행동은 `unproven`이다.
- Root·authoring package를 `1.3.5`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `77bf05ac11b4ef85991b00dec9f505c0072840634e4e6a2a5d21e7692ac5ffb9`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.5`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,353B/unpacked 258,258B다.

Release commit `ee79ffa376577bcac4396c8359c5e234b9170ca0`를 `origin/main`에 non-force fast-forward했고, annotated tag object `8d0b5845ef459a1ab749fb3de78da1d5292b1caa`의 `v1.3.5` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `f432e6d9c377ebd92a2041d77d47895ba6b09c4ba4462dd18c5202f77d3baab3`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `6e1ddd4e2019677b40e34a1ac2b0dd981769ac1f`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.5`, tree `77bf05ac11b4ef85991b00dec9f505c0072840634e4e6a2a5d21e7692ac5ffb9`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## 작업 사이클 도식과 배포 방식 템플릿

- v1.3.5 trial-11에서 뼈대는 처음으로 모두 돌았지만, 배포 선택지는 A를 둘로 나누고 B·C를 합쳤으며 사용자 정의 방식이 빠졌고, 진행 안내는 파일을 만든 뒤에 나왔으며, route 기록은 적지 않고 물었다. 원인은 흐름이 네 문서의 긴 문장들에 흩어져 AI가 매번 흐름을 스스로 짜 맞춘 것, 그리고 배포 방식을 문단으로 서술해 분기가 분리돼 있지 않았던 것이다.
- `20924c5`는 엔트리 맨 위에 짧은 화살표 도식으로 작업 사이클(시작·재개 → SOURCE ⟲ → 요청 시 ROUTE → BUILD → TEST → SOURCE)을 보여 주게 했다. 상세 규칙은 기존 절들에 그대로 두어, 도식과 상세가 겹치더라도 최상위에서 흐름이 보이게 했다. `aed3ca0`는 delivery.md를 같은 항목(모양, 맞는 경우, 비용, 이 컴퓨터에서)을 가진 A·B·C 템플릿과 사용자가 채우는 D 템플릿으로 나눴다. `e070aa3`은 도식의 안내를 3단계로 가리키게 하고 A의 장점 문구를 되살렸다.
- 설계는 코디네이터가 정하고 Claude Fable 5.1이 새 AI 읽기로 논리 검증했다. 새 AI 행동은 `unproven`이다.
- Root·authoring package를 `1.3.6`으로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `3442dc7f0bb8e6c8ca827f0dc408d810760cb28b3afc3533cbcf35cb37327eea`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.6`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 74,873B/unpacked 259,845B다.

Release commit `4c3a81200b9714d4c44dbca9dbf7f16fb3862cd8`를 `origin/main`에 non-force fast-forward했고, annotated tag object `5f52858aa9a774ea6370427e590e52e962abb02c`의 `v1.3.6` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `66080ae7a625d1513fb5f9d1a01dd138c2a6e7d3197e44930a381931fc26045c`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `8da63b90cffc5810816b439f7a6ed038b34821ff`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.6`, tree `3442dc7f0bb8e6c8ca827f0dc408d810760cb28b3afc3533cbcf35cb37327eea`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## 만드는 스킬에 흐름 지도와 템플릿을 유도

- Skill Rails는 자기 문서에 흐름 지도(작업 사이클 도식), 종류별 같은 항목 블록(delivery.md A·B·C·D), 작은·큰 템플릿(각인 블록, 3단계 안내)을 쓰면서도, 만드는 스킬에는 "Write prose" 절의 산문 한 문장만 넘기고 있었다. 사용자는 이 모순을 지적하고, 템플릿이 특정 선택 질문용이 아니라 모양이 반복될 때 쓰는 방법론이며, 흐름을 먼저 보여 주고 예시로 보여 줘야 한다고 했다.
- `19b8213`은 엔트리 4단계에 "target의 작업이 여러 단계·세션·되돌아감으로 진행되면 엔트리 첫머리에 화살표 흐름 지도를 둔다(지도는 방향만, 규칙은 아래 절)"를 넣고, "Write prose" 절의 기존 템플릿 문장을 세 행 블록(같은 것의 나란한 여러 종류 → 종류별 같은 항목 블록, 판단이 필요한 결과 → 고정 부분을 표시한 예시 하나(작은 템플릿), 그대로 맞아야 하는 결과 → 양식 자체(큰 템플릿))과 일반적인 두 모드 예시로 바꿨다. 예시는 특정 사례로 비치지 않게 Skill Rails 자신의 배포 선택지를 쓰지 않았다. 이어진 커밋은 "the work"를 "the target's work"로 좁히고 반복 구를 정리했다.
- Claude Fable 5.1과 독립 감사가 기획을 검증했고(위치·낱말·예시의 자기모순 교정), 구현 뒤에는 Fable 사용 한도로 Opus 5.5 두 검토자가 서로 모른 채 전수 인과 점검을 해 둘 다 "완성"으로 판정했다. 새 AI가 실제로 만드는 스킬에 지도와 블록을 넣는지는 `unproven`이다.
- Root·authoring package를 `1.3.7`로 맞추고 test의 core 고정 기대값 두 곳을 같이 옮긴 뒤 정상 builder로 투영한 generated tree는 `f3433842cc5346cc8e5e1e461c14791d884a374dbfdc46466196699c07aba9af`이며 이중 build가 같은 tree를 냈다. Source-side check는 package/core `1.3.7`, artifact-intact/source-current를 반환했고 `npm test`는 31/32다(실패 1건은 기존 `rg` 부재 환경 실패). `npm pack --dry-run --json`은 42 entries, packed 75,221B/unpacked 260,652B다.

Release commit `61d9eba0a1c2f7dd7cc99709bde715f37b8930e3`를 `origin/main`에 non-force fast-forward했고, annotated tag object `670d1c6ae9d8fced1123bbfddb3005a74a9b69d1`의 `v1.3.7` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json` 명령을 저장소 밖에서 실행했다. 이 명령은 installer hash `e35486fe9a58019c6a0349ef2f24a0cda6ddcb78a07b4b53ef972f4835e8b3a5`로 Codex·Claude Code(symlink/junction)에 설치했다. 설치 lock은 source `nanomia-ai/skill-rails`(github)이고, skillFolderHash `ddf590e933007932b169531d36742939969da881`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 installed `scripts/run.mjs check`는 package/core `1.3.7`, tree `f3433842cc5346cc8e5e1e461c14791d884a374dbfdc46466196699c07aba9af`와 `ARTIFACT_INTACT`를 반환했다. npm registry publish는 수행하지 않았다.

## v2.0.0 — 산문 + 선언한 도구 (E-042)

### 이 절이 대체하는 현재 주장

- "산문 target 설치본은 `scripts/run.mjs check`로 스스로 integrity를 확인한다"는 더 이상 현재 주장이 아니다. `record`·`tools`·`embeddedCoreTooling`을 선언하지 않은 target에는 실행 파일을 생성하지 않고, 선언한 도구와 저작 CLI는 각 선언에 따라 전달된다. 설치본 확인은 receipt와 저작 CLI `check --out <폴더>`가 한다. record target의 `scripts/run.mjs check|initialize|record`는 유지된다.
- "prepare-record 코드·schema는 재현 증거로 보존된다"는 tag `v1.3.7`(`61d9eba`)의 별도 root 재현으로 대체됐다. `evals/*/results/`의 결과 파일은 보존된다.

### Proven (구조·전달)

- `npm test`: 38개 중 37 pass, 1 skip(이 Windows 호스트가 폴더 안 파일 symlink 생성을 EPERM으로 거부). 최상위 junction 선언 거부 테스트는 이 호스트에서 실제 실행되어 통과했다.
- 기존 record 안전 테스트(정상·멱등, input stale/output conflict 구분, answer 검증, non-UTF-8, bootstrap·marker·CRLF frame, 다른 card 보존, renderer 실패, lock, exchange 이식, reread 불일치)는 mode 제거와 exchange schemaVersion 2 이후에도 모두 통과했다.
- 도구: 파일·폴더·바이너리 템플릿의 바이트 그대로 전달, 두 target 공유와 도구 변경 시 소비 target만 source-stale, 미선언·root 탈출·경로 충돌·대소문자를 접은 파일↔폴더 충돌·link 선언·도구 안의 빈 폴더의 fail-closed, inspect/overview의 도구 owner·consumer·산출 경로, 도구 ID와 target ID가 겹칠 때 `INSPECT_AMBIGUOUS`.
- 아무 도구도 선언하지 않은 target의 산출물은 `SKILL.md`·`references/`·receipt뿐이다(작은 separate-project target은 `SKILL.md`와 receipt 두 파일).
- 저작 target `skills/skill-rails/`: 30 files/204,589B(receipt 포함), tree `eea7f2a2a20002251e6ed5f0770e6e447b7c5504ff6125d82393e35fb648bab3`, artifact-intact/source-current, double-build 동일, package/core `2.0.0`.

### Proven (한 fresh 저작 관찰)

- 별도 project에 후보 저작 스킬만 설치한 상태에서 fresh Claude Sonnet 1회가 "PR 설명 검토 스킬" 요청을 처리했다. 정확한 양식(세 heading·Risk level 값)은 Node 검사 도구로, 의미 판단(Summary의 이유, Testing의 위험 범위, 제안)은 산문으로 나눴다. 내장 CLI로 double-build 같은 tree, `check` intact/source-current, route A 설치본 `check` intact를 얻었고 설치본에서 도구를 좋은/나쁜 예시에 실행해 기대한 통과·위반 목록을 받았다. Review 절을 따라 엔트리를 다시 읽고 판정 기준 누락을 스스로 고쳤다.
- 이 관찰은 한 요청·한 모델·Claude 한 host만 증명한다. 그 관찰에서 드러난 "새 검토자가 없을 때" 공백과 검토 대상 경로(생성물이 아닌 canonical entry)는 같은 Review 문장에서 고쳤고, 고친 문장의 fresh 행동은 `unproven`이다.

### Proven (실사용 관찰, 2026-10-16)

환경: 시나리오마다 새 project에 실제 installer(`npx skills@latest add <로컬 skills/skill-rails> --copy`)로 후보를 설치하고, 실제 host CLI에서 스킬 이름 없는 한국어 사용자 요청으로 실행했다. Claude Code 2.1.300(`claude -p --setting-sources project`, 전역 v1.3.7 skill-rails·plugin 배제, 모델 claude-opus-5-5), Codex 0.160.0(`codex exec -m gpt-6.1-sol`, 전역 skill-rails·skill-rails-next disabled). 질문에는 코디네이터가 사용자 사실만 답했다. 계획과 소견은 Codex 검증자가 교차 검토했다.

- 도구 판단: 자유 형식 메일 스킬(Codex)은 도구 없이 기준·예시 템플릿·제시 전 자기 대조로 저작했다. 단계 간 고정 필드 인계 스킬(Claude·Codex)은 둘 다 스킬 3개 + 공유 module + 공유 검사기로 나누고 blocker 해소 판단은 산문에 남겼다. "확실하게" 어조 다듬기 스킬(Claude)은 어조 판단을 산문에 두고 코드·URL·숫자 보존 불변식만 검사기로 뺐다. 다른 사람이 고치는 CHANGELOG 기록 스킬(Claude)은 요구에서 core `record`를 골랐다.
- 기존 기능: Devflow source 복사본(10 target, 12 module)을 두 host가 "2.0으로 올렸더니 빌드가 안 된다" 요청에서 v1 거부 안내만 보고 스스로 전환·빌드했고, 산출 `SKILL.md`·references가 같은 snapshot의 v1.3.7 빌드와 바이트 동일했다(코디네이터 기계 대조: 73 파일 동일, 차이는 receipt와 의도적으로 제거한 산문 runtime 5파일/target, double-build 동일, 공유 module 수정 시 소비 target만 stale). CHANGELOG 스킬은 빌드·route A 설치 후 fresh AI 사용에서 사람 항목 보존, 실행 중 끼어든 편집의 `OUTPUT_CONFLICT` 거부 후 재판단·기록, 같은 PR 재실행 skip을 보였다.
- 도구 전달 route: Codex가 만든 인계 스킬을 다른 project에 `npx skills add <project>`로 설치한 사본 6개(.agents/.claude × 3)가 `check --out` artifact-intact, 도구 바이트 동일. 그 설치본을 fresh Codex가 쓰며 blockers 누락 인계 파일을 받자 도구 `invalid` → 계획 메모에서 blocker 복구 → `blocked`로 멈추고 구현하지 않았다.
- 조건부 읽기: 새 package의 `new-package.md`, 도구를 다룰 때의 `tools.md`, 경로 선택·실행 때의 `delivery.md`와 방법론의 선택 구간을 읽는 장면을 관찰했다. 일부 Codex run은 빌드 요청 전 저작 단계에서도 `build-and-test.md`와 `project-docs.md`를 미리 읽었다. 조건부 읽기가 항상 최소 범위에 머무는지와 읽기 비용·이해도의 상대 효과는 `unproven`이다.
- 고친 소견 2건(각 한 번 재관찰): 앞선 빌드 요청이 이후 변경의 build root 재빌드로 승계된 장면(Claude) → 요청 범위 문장 후 재관찰에서 재빌드하지 않고 물었다. 검사 도구 편의로 기존 `state.md` 형식을 YAML→JSON으로 동의 없이 바꾼 장면(Codex) → migration 비용·동의 문장 후 재관찰에서 기존 YAML 형식을 유지하고 migration을 요구하지 않았다.
- skill-creator 비교 반영: description 작성 기준, fresh 검토자에게 기대 답·의심 문제를 주지 않기, 우위 결정 시 이전/부재 run과 비교. build의 name/description 검사는 YAML 해석 없이 오거부·미검출이 재현되어 채택하지 않았다.
- 배포 직전 문장 단위 감사(Claude·Codex 독립 2인, 3자 creator 비교 1건, 반영분 Codex 재검토 "추가 수정 없음"): 손상된 생성물에 같은 출력으로 재빌드하라는 안내가 같은 거부를 반복함을 재현해 새 출력 디렉터리를 거치는 비파괴 복구 안내로 바꿨다. 이 밖에 기존 package일 때만 `inspect`, 요청된 시험의 과제 범위(사용자가 정한 과제 또는 주 용도 한두 개)와 실행 과정 읽기, 시험이 의존하는 도구만 설치본에서 실행, 경로를 고르는 동안만 네 경로 제시, record renderer의 실제 stdin/stdout·marker 계약, binary 자원은 선언한 도구로, 자기 결과 검증 도구는 도구 판단 기준으로, 개발 테스트는 도구가 둔 것만으로 문장을 교정했다. 교정 문장의 fresh 행동 효과는 `unproven`이다.

### Proven (배포 후 실사용, 2026-10-16)

공식 설치본(전역 v2.0.0)과 tag `v1.3.7` 사본으로, 사람이 실제로 할 요청과 답만 썼다. 계획 전제는 Codex 검증자가 먼저 검토했다(v1의 임시 계산 허용, 청구 의미를 요청에 명시, 자연 선택과 명시 호출 분리, record가 자연스러운 요청으로 교체).

- 이전 대비(Claude, 같은 모델·격리·같은 답): 두 카드사 CSV(인코딩·열·취소 방식이 서로 다름, 할부·해외 포함) 월별 카테고리 정리 스킬을 v1.3.7과 v2.0.0으로 각각 저작했다. v1은 산문 스킬(매 실행 AI가 계산 코드를 새로 씀), v2는 계산 도구 + 카테고리 판단은 AI로 나눴다. 두 스킬을 11월 새 데이터로 fresh AI가 각 2회 사용: 네 번 모두 총액·카드별 소계가 독립 정답(4,006,101원)과 같고 카테고리 합이 총액과 일치했다. 사용 1회 비용은 v1 약 $0.44·48초·2턴(실행마다 약 1.9천 자 임시 코드), v2 약 $0.19·26초·1턴(임시 코드 없음, 두 실행 출력 동일). 저작 비용은 v2가 약 $1 더 들었다(자체 오류 사례 확인·fresh 검토 포함). 이 과제에서 정확성 우위는 없고, 사용 비용·변동성에서 v2가 앞섰다.
- 고친 문장의 행동: 경로를 말한 빌드 요청에 네 경로 메뉴 없이 진행(두 버전), 설치본 손편집을 원본으로 옮겨 재빌드(두 버전; v2는 총액을 도구 출력으로 옮김), "테스트해 봐"에 주 용도 과제 1건으로 시험하고 과정까지 보고(v2 68초).
- 선택·대기(실제 전역 환경, 기본 skill-creator 존재): 스킬 이름 없는 요청에 대화형 Codex와 Claude 모두 skill-rails를 골랐고, 첫 파일 전 문서 질문 뒤 파일 없이 멈춰 기다렸다. Codex는 답 뒤 산문 원본만 쓰고 빌드하지 않았으며, "테스트까지"에 경로 A–D를 묻고 기다린 뒤 샘플 2건으로 시험했다(1분 15초).
- record(Codex exec, 실제 전역 환경): 별도 자동 구역 요청에 core `record`를 스스로 골라 renderer를 첫 시도에 맞게 썼다(작성 중 runtime 원문도 미리 읽음). 새 세션 사용에서 첫 기록, 구역 밖 사람 편집 뒤 다음 PR 기록이 사람 바이트를 그대로 보존했다.

### 방법 원문 재구성 (release 전, 2026-10-16)

`docs/guide/ai-skill-evolution-method_ko.md`를 60,303B/988줄에서 48,353B/438줄로 다시 썼다. 각 절의 의도는 유지하고, 본문을 반복하던 철학 표·실행 규약 23항·장면 표·요약은 지웠다. 같은 경계 경로를 다루던 두 절(옛 §4.3·§5.5)을 하나로 합쳤고, 채울 양식은 이유를 단 질문으로 바꿨다. 기준안 비교는 "이전보다 나은가"가 걸린 결정에만 붙도록 조건을 달았다. 옛 문장은 조건 없이 읽혀 사용자 요청 시험의 범위를 흐릴 수 있었다. 교차 검증 절에는 여는 조건을 넣었다. 라우팅표는 상황 기준으로 바꾸고, 목적과 범위가 분명한 스킬 하나는 저작 지침을 따르게 했다. 덧붙여 저작 지침에는 흩어짐·이름 중복·모호어에 대한 한 문단을 더했다(사용자가 보고한 실패). SKILL.md가 부르는 절 번호의 주제는 그대로다. Codex 검증자의 대조 결과, 옛 절과 문장 묶음 전부의 의도가 보존됐고 필수 수정 두 곳이 나왔다. 하나는 판단을 입력받는 도구까지 "의식"으로 단정하던 문장이고, 다른 하나는 고위험 예외를 취소하던 문장이다. 둘 다 반영했다. 아래 관찰은 이 1차 재구성본에서 했다.

사용자 판단으로 2차 압축을 했다. 1차본은 줄 수만 절반이었고 글자 수는 27,964에서 21,958로 21% 줄었을 뿐이라, 여전히 풀어 쓴 서술이 많았다. 2차본은 15,824자다(원래 대비 −43%). 각 절을 방향 한 문장과 이유, 그 아래 예시나 실패 장면 몇 개로 다시 썼다. 겹치던 착수 확인 목록은 §0.1 하나로 모았다. §8.2에는 목록으로 쓸 것(닫힌 집합, 빠지면 틀리는 것)과 방향과 예시로 쓸 것(열린 판단)을 가르는 기준을 넣었다. Codex 검증자가 원래 원문과 다시 대조해 필수 3건을 찾았고 모두 반영했다. 세 건은 결정 가능한 사실의 조건부 기계 소유와 산문이 맡을 사용 맥락, 구현 전 직접 소비자와 되돌림 확인, 관찰 부족으로 닫을 때의 재개 정보다. 권장 4건(혼합 결과의 사전 걷기, §4.3 복잡성 기준이 가설을 탈락시키지 않게 하는 명료화, §8.2의 '한 문장' 강제 제거, 시작·승격 조건의 목록화)과 축약 2건도 반영했다. 같은 패치에서 runtime namespace `skill-rails-next`(구역 표시, 프로젝트의 교환·잠금 폴더, 임시 파일 이름)를 `skill-rails`로 바꿨다. 그래서 v2.0.0의 record로 쓴 구역은 새 버전이 알아보지 못하고 새 구역을 덧붙인다. tools.md에는 region-id 규칙(소문자 kebab, renderer가 매번 같게, 파일당 하나)을 적었다. 재빌드 tree는 `b6ea110aeaa79c3228c2e579a511097b179949c407e4ce605a3efb586906028d`(이중 빌드 동일)이고, check 결과는 intact·current, npm test 결과는 37 pass/1 skip이다. 2차본으로 바뀐 저작 행동은 관찰하지 않았다.

3차로 전면 재작성했다(20547자). 사용자 지적은 세 가지였다. 첫째, '기계', '다른 AI', '늪 탈출', '입장권'처럼 작성 대화에서만 통하는 말이 처음 읽는 AI에게 뜻이 서지 않는다. 둘째, 문체가 AI식으로 추상적이다. 셋째, 문서가 무엇을 왜 막는지를 앞에서 보여 주지 않는다. 그래서 §0에 이름 정의(작성 AI, 실행 AI, 사용자, 도구, 정본)와 막으려는 실수 여덟 가지를 두었다. 여덟째 실수는 요청받은 것만 하는 소극성이다. 각 절은 결론 문장을 먼저 쓰고 이유와 예시를 뒤에 두었다. §5 '고치기 전에 위치와 형태를 한 번 다시 본다'를 새로 두고, 과잉을 막는 제한을 함께 넣었다. §9.3 '목록으로 쓸 것과 방향으로 쓸 것'은 독립 절로 세웠다. 절 번호가 바뀌어 SKILL.source.md의 참조를 §5, §§9.3–9.4, §10, §9.4로 고쳤다. Codex 검증자는 맥락 없이 처음 읽는 독자로 검토했고, 별도의 새 AI에게 읽혀 해석도 관찰했다. 필수 4건을 반영했다. 첫째, 일반 수정의 읽기 경로에서 §7의 구현 전 기준에 도달하지 못했다. 둘째, 깊이 1의 '다른 AI 검토 금지'가 §9.4의 짧은 해석 시험까지 막았다. 셋째, '정본'의 정의가 생성 사본을 금지하는 것으로 읽혔다. 넷째, '도구는 형식만 증명한다'가 계산과 관찰까지 제외했다. 권장 3건도 반영했다. 예시 개수 강제를 없앴고, 효과 비교에서 '전체 참조 가능'을 '전체 정독'과 구별했으며, 조사 준비 문장을 나눴다.

4차는 사용자 지시에 따라 진행했다. 지시는 세 가지였다. 검증자 결론을 확신하지 말 것, 선후 충돌·흩어진 유사 내용·모호한 기준을 전수 검사할 것, 드리프트 정의를 대조할 것. 먼저 종료된 검증자 세션(`01a14036…`, gpt-6.1-sol medium)을 같은 사양으로 이어 열었다. 그다음 검증자와 조정자가 서로의 결과를 보기 전에 각자 감사하고, 결과를 맞바꿔 이견을 좁혔다. 조정자가 남은 이견을 근거와 함께 결정했고, 검증자가 반영 결과를 수렴 확인했다. 반영한 것은 다음과 같다. §0에 드리프트 정의와 방어 위치를 두었다(원래 원문과 3차본 모두 정의가 없었다). §0.1 첫 행은 아래 행을 배타가 아니라 더해 읽게 했다. 3차 M1 반영이 모든 작업에 §5·§7을 강제로 읽히던 과잉을 되돌리고, '구현을 시작한다 → 7' 행을 따로 두었다. §7은 예상 밖 발견을 세 갈래로 나누고, 끝내기 전에 현재 정본과 결과를 대조하게 했다. 앞의 '아니오: 기록하고 계속' 분기가 개선 채택 조건을 가리던 선후 충돌이 풀렸다. §8.3의 실패 신호는 '주장과 관계없이 전부 시험'으로 좁혀, 원래 원문의 강도로 되돌렸다. 세 번째 수정 규칙은 §10.2 한 곳에 모으고, SKILL.source.md의 해당 참조를 §10.2로 바꿨다. 검토 이름은 읽기 시험(§9.4)과 독립 검토(§11)로 고정했다. §8.1은 '네 가지 검증'으로 바꿨다. §11 판단 행에는 작성 AI가 검토 결과를 결론으로 받지 않고 지적마다 원문에 대조하며, 이견은 근거로 좁힌다는 내용을 넣었다. 그 밖에 '약속'은 위치별로 다른 말로 바꾸고, 경계 기준을 명확히 했다. §5와 §7은 '근거 있는 개선은 알리고, 반영은 7절 조건으로' 판단하는 한 경로로 정리했다.

A/B 실사용 비교를 했다(v2.0.0 릴리스 tree `eea7f2a2…` 대 후보 tree `a3125d51…`). 두 장면을 Codex·Claude에서 각 1회씩, 모두 8회 돌렸다. 두 버전의 조건은 같고, 각 프로젝트는 시작 상태를 커밋해 두었다. 판정 기준은 실행 전에 정했고, 검증자의 계획 검토 6건을 반영했다.
- S1: 카드 지출 스킬에서 달마다 분류가 달라진다는 요청이다. 9월·10월 폴더에 서로 다른 대응표를 두어 실제로 재현했다.
- S2: 정책 파일과 샘플 문의가 있는 상태에서 고객 문의 답장 스킬을 새로 만드는 요청이다.
- 결과물은 X/Y로 가려 검증자가 채점했다.
- 블라인드 판정은 S1-Codex 동등, S1-Claude 후보 우세, S2 두 호스트 동등이다. S1-Claude에서 후보는 기존 월별 대응표의 일회 이전과 충돌 확인을 스킬 원본에 남겼다. v2.0.0은 대응표 경로만 바꾸고 이전은 대화 속 후속 제안으로 두어, 새 세션에서는 다시 분류할 수 있었다.
- 공통 관찰: 여덟 실행 모두 문장을 세 번째로 다듬지 않고 원인 위치(대응표 경로)를 고쳤다. 모두 빌드를 하지 않았고, S2에서는 도구를 만들지 않았으며 유형별 대본도 쓰지 않았다.
- 사전 규칙상 차이는 두 호스트가 같은 방향일 때만 센다. 따라서 일관된 개선은 증명되지 않았고, 퇴보도 관찰되지 않았다.
- 비용: 방법 원문을 읽은 양은 v2.0.0이 합계 약 98KB, 후보가 146KB였다. 후보 원문이 짧아 Claude가 S1에서 전체를 읽었기 때문이다. 그래도 입력 token 합계는 2.20M 대 2.28M(+4%)이고, 걸린 시간은 709초 대 618초였다.
- 채점자는 두 버전 공통의 결함 하나를 찾았다. 시험용 정책 문구('기간과 관계없이(수령 후 30일 이내)')의 이중 해석이다. Claude 결과는 이 경우를 보류하는 경계가 약했다. 버전 차이가 아니라 시험 자료의 모호함이다.

5차로 압축했다(21,270자/466줄 → 10,378자/198줄, 항상 읽는 §0–0.1은 2,643자 → 1,567자). 사용자 지적은 이랬다. 이전 판이 검토 지적마다 문장을 더해 불어난 것은 이 문서가 막으려는 드리프트 자체다. AI는 나열된 것보다 스스로 떠올린 것을 더 잘 지킨다. 그래서 각 절을 배경·의도·지킬 것으로 다시 쓰고, 원칙에서 떠올릴 수 있는 나열은 지웠다. 그 교훈은 §0에 사례로 넣었다. 절 번호가 바뀌어 SKILL.source.md 참조를 §5, §§8.3–8.4, §9, §8.4, §9.2로 고쳤다. 검증자의 기준은 '처음 읽는 AI가 원칙에서 떠올릴 수 없게 된 손실'이었다. 그 기준으로 반드시 2건이 나왔고, 둘 다 닫힌 조건에서 단어가 빠진 것이었다. 처음부터 다시 설계할 때 들어올 수 있는 근거의 '검증된 성질', 그리고 경로를 따라갈 조건의 '조용한 데이터 손실·보안'이다. 두 건 모두 문장을 늘리지 않고 해당 문장 안의 단어로 복원했다. 압축본의 실사용 행동은 관찰하지 않았다. 이어서 출처 목록과 인용 표시를 지웠다(8.8K자/187줄). §8.2의 실행 AI 정의는 나중에 고치거나 중간에 이어받는 AI까지 넓혔다. 작성 맥락이 없는 Claude 서브에이전트에게 문서만 주고 다섯 상황을 묻는 읽기 시험을 했다. 다섯 상황은 세 번째 수정 요청, 허용 값과 판단이 섞인 작성, 근거 없는 검토 지적, 긴 작업 뒤 보고, 범위를 넘는 더 나은 구조다. 다섯 모두 의도한 행동으로 답했다. 남은 갈림 중 행동을 바꾸는 것은 하나였다. 끝내기 전 대조에 사용자 지시가 포함되는지가 분명하지 않았다. 그래서 §6을 '사용자 요구의 원문과 현재 정본'으로 바꿨다. 나머지 갈림은 읽는 AI가 스스로 판단할 몫이라 고치지 않았다. 실사용 전 마지막 전수 감사(ad4d7c3)는 entry, reference 5개, 방법 문서를 대상으로 했다. 검증자와 조정자가 서로의 결과를 보기 전에 각자 감사했고, 판정 기준은 방법 문서였다. 검증자가 반드시 1건을 찾았다. `project-docs.md`의 유지보수 안내가 생성본의 수동 수정을 버리라고 해서, CLI(`check.mjs`)의 '사본을 두고 사용자 의도를 정본으로 옮긴 뒤 새 빌드를 확인하고 교체'와 어긋났다. 그대로면 사용자가 생성본에 직접 넣은 변경이 사라진다. 이 구절을 CLI와 같은 뜻으로 바꿨다. 권장 1건(entry의 '판단 결과 → 예시 하나' 행 삭제)은 조정자가 반박했다. 그 행은 '모양이 반복되는 곳'에만 적용된다는 이유였고, 검증자가 철회했다. 남은 반드시 항목은 없다. v2.0.1 release commit `87668fe`를 `origin/main`에 non-force fast-forward로 올렸다. annotated tag `v2.0.1`(`3cf4a1b`)의 peeled commit이 같은지 `git ls-remote`로 확인했다. 그 뒤 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 Codex와 Claude Code(symlink)에 다시 설치했다. 양쪽 설치본의 내장 `check --out` 결과는 package `2.0.1`, tree `12aef89cf89dce635730075ebfc3238350c3f670019859ae6ae736dcf426e6b4`, artifact-intact다. 저장소 원문 기준으로는 source-current다.

새 Codex 저작 AI 관찰(`codex exec`, 격리)은 다음과 같다.
- 같은 회의록 스킬 요청에서 방법 원문을 읽은 양은 새 원문 30.7KB(300/438줄), v2.0.0 원문 31.8KB(572/988줄)로 거의 같았다. Codex는 150줄 단위로 읽어 라우팅 행과 무관하게 큰 덩어리를 읽는다. 같은 실행의 누적 입력은 약 50만 token이어서, 원문이 차지하는 비중은 2% 안팎이다.
- "두 번 고쳤는데도 같은 가맹점 카테고리가 달마다 다르다"는 요청에서는 §8.2–§9를 열었다. 문장을 세 번째로 고치는 대신 원인을 찾았다. 대응표가 월별 CSV 폴더에 저장되던 구조였다. 그래서 도구에 월과 무관한 대응표와 기존 분류의 덮어쓰기 차단을 넣고, 새 가맹점만 AI가 판단하게 했다. 회귀 시험 1개를 더했고, 빌드는 요청대로 하지 않았다(314초).

v2.0.2는 사용자 요구(계획·결과를 확정하기 전 검수, 인과와 먼저 쓴 글과의 의미 충돌, 실제 수정 뒤 전체 재검수)를 원문에 대조해 빈틈 두 곳을 고쳤다. 첫째, entry Review의 마지막 항목이 지적을 고친 뒤 "Review the changed part again"으로 바뀐 부분만 다시 보게 해, 고친 문장이 고치지 않은 글을 깨는 경로가 남아 있었다. 고친 뒤에는 entry부터 다시 보게 바꿨다. 둘째, 방법 문서의 끝내기 전 대조는 §6(라우팅표의 구현 행으로만 열림)에 있어 계획 단계에 닿지 않았고, 대조 대상이 요구 원문과 정본의 목적·기준·금지뿐이었다. 그 문장을 늘 읽히는 §0으로 옮겨 뜻을 바꾸는 계획까지 넓히고, 고치지 않은 앞뒤 글과의 충돌·인과를 넣었으며, §6에는 가리킴만 남겼다. 이 세션의 경험은 별도 예시로 넣지 않았다(이유 문장이 담는다). Codex 검증자의 독립 감사는 반드시·권장 모두 없음이었고, 조정자의 권장 1건(§0 이유절의 '기억 속 기준은 원문과 다르며'가 7행과 중복)은 교환 뒤 합의해 지웠다. 작성 맥락 없는 Sonnet 서브에이전트 읽기 시험(계획 제출 전, 지적을 고친 뒤 완료 보고 전, 오타 수정)은 세 장면 모두 의도한 행동으로 답했다. 재빌드 tree는 `4fa97116f815da9aff6c8bc4b72f3b6c9b357621e0db0cacb82779b9a8225f8a`(이중 빌드 동일), check는 intact·current, npm test는 37 pass/1 skip이다. 바뀐 저작 행동의 실사용은 관찰하지 않았다. Release commit `0d80ae4`를 `origin/main`에 non-force fast-forward로 올리고 annotated tag `v2.0.2`의 peeled commit이 같음을 `git ls-remote`로 확인했다. 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 Codex와 Claude Code(symlink)에 설치했고(installer hash `1179bd08…`), 양쪽 설치본의 내장 `check --out`은 package `2.0.2`, tree `4fa97116…`, artifact-intact다.

흐름 지도·문서 양식(E-043, release 전): entry *Write prose another AI can act on*에 "Lay out the whole before its parts"(지도 먼저, 절은 지도의 순서·이름, 확인은 독립 칸, 공유 규칙의 자리, 짧은 목록이면 지도 불요)와 "Give each block the form its content asks of the reader"(블록 모양 선택 기준, 한 절 한 판단, 관례 통일, 조건부 파일 첫 줄·긴 파일 절 목록, 스킬이 쓰는 문서)를 넣고 *Split the work*의 지도 문장을 가리킴으로 바꿨다. 우리 entry 지도에는 절 이름을 붙였다. Review와 방법 문서는 고치지 않았다. Codex 검증자 독립 감사는 반드시·권장 모두 없음이었고(원문 SHA-256 `9b538f6b…`), 읽기 시험 관찰을 교환한 뒤에도 새 결함이 없다는 데 합의했다. 작성 맥락 없는 Sonnet 서브에이전트 읽기 시험(빌드된 `SKILL.md`만 제공, 기대 답 비공개): 작은 스킬(회의록→글머리표 셋)은 지도·단계 절 없이 진입 문서 하나로 썼다. 지도가 확인 단계를 빠뜨리고 검토·확인이 한 문단 끝에 묻힌 초안을 리뷰시키자, 리뷰어가 스스로 그 두 가지와 절-지도 불일치를 지적했다(Review가 새 기준을 벽으로 적용). 단계 스킬(월별 경비 보고서)은 첫머리 지도(반려 루프 포함)와 단계별 "하는 일/넘어가는 조건" 표, REVIEW·CHECK 독립 칸으로 썼다. TOTAL·CHECK 상세를 한 절에 둔 것은 표가 단계 규칙을 소유하고 같은 판단을 공유해 결함으로 보지 않았다(검증자 동의). 재빌드 tree는 `108f3b4fec2802476009f78e5765cc3be05914265cd91e328d505da083aead8e`(이중 빌드 동일), check는 intact·current, npm test는 37 pass/1 skip이다. 각 시험은 1회이며 실제 저작 반복성과 설치본 사용은 `unproven`이다.

v2.0.3·v2.0.4 release와 실사용 비교(E-043): v2.0.3(`4cc95a7`, tree `f7678f4f…`)을 tag·push하고 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 설치했다(양쪽 check intact, 2.0.3). 시나리오마다 새 project에 후보를 `npx skills@latest add <폴더> --copy`로 설치하고 `claude -p --setting-sources project --model claude-opus-5-5`로 같은 한국어 요청(s1 개발 흐름, s2 환불)을 저작시켰다. 1차 블라인드(Codex): s1 비슷함, s2 v2.0.2 우세 — v2.0.3 지도의 2차원 분기 그림이 원인. Haiku·Sonnet 지도 읽기는 대체로 맞혔으나 위치로만 암시된 경로와 확인 실패 출구 부재를 짚었다. 기준을 "전이를 말로, 배치에만 기대지 않음"으로 다듬은 후보로 s1 1회·s2 2회 재저작, 맥락 없는 Claude(opus) 블라인드 판정: s1 v2.0.4 > v2.0.2(근소), s2 v2.0.4(1차) > v2.0.4(2차) > v2.0.2. Haiku는 v2.0.4 지도 경로 질문 9개를 모두 맞혔다. 판정자의 공통 약점(요약이 본문 예외를 잃음, 되돌아가는 줄 밑의 ▼)을 반영한 최종 후보로 s1·s2 각 1회 재저작해 상태·전이 표와 문장 전이를 확인했다. Codex 교환 9–13차로 문구를 좁혔고 최종 전체 재검수는 없음. Release commit `f08b832`를 non-force로 올리고 annotated tag `v2.0.4`의 peeled commit이 같음을 `git ls-remote`로 확인했으며, 저장소 밖에서 같은 공식 명령으로 Codex·Claude Code(symlink)에 설치해 양쪽 `check --out`이 package `2.0.4`, tree `db40a9c0…`, artifact-intact임을 확인했다. 판정은 장면당 1–2회 저작에 대한 것이며 반복성, 다른 host·모델, 실제 실행 AI의 누락 감소는 `unproven`이다.

v2.0.4 격리 실사용 시험과 v2.0.5(E-044): 시나리오마다 빈 git 저장소에 GitHub 공식 설치(`npx skills@latest add nanomia-ai/skill-rails --skill skill-rails --agent <host>`, 프로젝트 범위)만 두고, 실행은 매번 새 host 프로세스가 했다(코디네이터·검증자가 아님). Codex는 임시 CODEX_HOME(인증만 복사, 사용자 전역 스킬 경로 비활성 — 남는 것은 Codex 기본 내장 스킬), Claude Code는 `--setting-sources project`(사용자 설정·스킬 제외; 사용자 `CLAUDE.md`는 host가 계속 읽어 남은 오염으로 기록). 사전 판정 기준을 정한 뒤 병렬 실행했다. 결과: A(Codex low, 질문이 필요한 새 스킬+시험) 1턴에서 관리 문서·배포 route를 묻고 파일 전 정지, 답 뒤 빌드·프로젝트 설치·새 AI 시험 — 통과. B(Codex medium, 경비 도구) 사전 계산 정답과 합계 4,156,200원/61건·영수증 누락 6건·중복 2그룹 일치, 설치본에서 도구 실행 — 통과. C(Sonnet, 콘텐츠 발행 흐름) 지도·단계 표·도구 상태 전이는 통과, 다른 세션 팩트체크를 별도 스킬로 나누지 않음·리뷰 독자 읽기 누락 — 부분. D(Opus, 기존 스킬 수정) 모든 기준 일관 수정, 새 정책 규칙은 정책 정본에만, 맥락 없는 AI 읽기, 빌드본 뒤처짐 고지 — 통과. E(Codex medium, 다음 날 이어받기) AGENTS.md·current.md 먼저, 기록된 route 재사용, 생성물 손편집 없음, 재빌드·설치본 교체·새 AI 시험, current.md 열린 질문 제자리 갱신·변경 기록 분리 — 통과. F(Sonnet, 반복 실패) 세 번째 문장 수정 대신 "달마다 새로 판단해 지난 결정이 사라짐"을 원인으로 찾아 가맹점 기준표로 구조 수정 — 통과(리뷰 독자 읽기는 누락). G(Codex low, 공유 규칙) module 하나와 공유 도구 하나를 두 target이 사용 — 통과. H(Opus, 커진 스킬 정리) 세 스킬로 분리, 원래 규칙 18개 모두 해당 스킬에 보존, description으로 서로 구분 — 통과. 2차로 빌드된 스킬을 다른 host·모델의 새 AI가 새 프로젝트에서 실제 과제로 썼다: 회의록(Claude Sonnet, Codex 저작 스킬) 결정·담당·기한 정확(기한 미정 표기 한 곳 "없음"), 10월 경비(Claude Opus) 정답과 2,079,700원/41건·누락 F024·F035·중복 F006/F041 일치, 환불 문의(Codex low) 36,000원·승인 불필요·실행 미주장·정책 조건 확인 요청 — 모두 통과. 사용자 전역 스킬 폴더는 전후 동일했다. 리뷰 누락 수정(E-044) 뒤 재시험 결과는 E-044에 있다. v2.0.5 tree `5e2d5a82098ca93b63d9e86ca9af2b95be78e00ba4cb385338cb2099bd6d47f0`(이중 빌드 동일), npm test 37 pass/1 skip. Release commit `c449726`과 annotated tag `v2.0.5`의 peeled commit이 같음을 `git ls-remote`로 확인했고, 공식 명령으로 Codex·Claude Code(symlink)에 설치해 양쪽 `check --out`이 package `2.0.5`, tree `5e2d5a82…`, artifact-intact다. 장면당 실행 1–4회다. 리뷰 수행 판정 근거: Claude는 `--output-format stream-json`의 도구 호출(Task/Agent), Codex는 `$CODEX_HOME/sessions`의 내부 세션 기록(`spawn_agent`와 하위 세션; `exec --json` 출력은 이 호출을 항상 싣지 않음), 그리고 원래 세션을 이어 "어떻게 검토했는지" 되물은 답이다(Sonnet 5회의 답은 기록과 일치). 남은 위험은 Sonnet이 기존 스킬을 고치는 작업에서 독자 읽기를 자주 생략하는 것이다(시험 문구의 "자리를 비우니" 없이도 2회 중 1회 생략).

v2.0.6(E-045) 리뷰 주체 교정: 위 리뷰 수행 집계는 하위 에이전트 호출을 리뷰로 센 기준이었고, 사용자 방향(자기 검토가 기본, 다른 에이전트는 요청 시 선택)과 맞지 않았다. 되물음 답(5건)에서 생략한 Sonnet 실행은 하위 에이전트를 띄우지 않았을 뿐 아니라 쓴 원문을 다시 읽지도 않았다(c-flow3·d-modify8·f-repeat5). f-repeat7은 "제가 쓴 파일을 제가 훑어본 정도라, 그건 skill-rails가 요구하는 검토가 아닙니다"라고 답해, 하위 에이전트 중심 문구가 자기 재독의 가치를 지웠음을 보였다. 변경 뒤 커밋 전에 저작자와 Codex 검증자(gpt-6.1-sol medium)가 따로 단어·문장 단위로 전수 검사했다. 범위는 entry 전부, reference 5개, 방법 문서 전부다. 검사 항목은 의미 중복, 희석, 인과 흐트러짐, 기준 모호, 고치지 않은 앞뒤 글과의 충돌, 그리고 같은 종류의 잘못된 기준이다(요청 없는 다른 에이전트 실행, host마다 애매한 실행 주체, entry와 방법 문서의 기준 차이). 저작자 쪽 검사에서 고친 것: 자기 읽기와 다른 에이전트 항목이 서로를 배제하는 것처럼 읽히는 문장("also"로 추가임을 밝힘), 리뷰 절 머리말과 겹친 이유 문장, 자기 읽기 뒤 "그 답"이 가리키는 대상, §10의 겹친 브리핑 항목, 설치본 시험의 fresh AI 정의, 방법 §2.1이 자기 읽기 시험까지 생략 가능한 비용으로 묶던 문장. 검증자는 최종 원문(SHA-256 entry `e2ad9d86…`, build-and-test.md `43f9f294…`, 방법 문서 `635dbef1…`)에 대해 필수·권장 수정 없음으로 판정했고, 앞선 교환에서 하위 에이전트 의무화를 타당하다고 본 자기 판단을 철회했다. 실제 모델 준수는 이 release 뒤 시험으로 본다(`unproven`). 빌드 tree `c56cede42324d612568dd0eb7709121b2543ae11de9c289d6a3c7d68db317872`, 두 번 빌드 hash 일치, `check` artifact-intact·source-current, `npm test` 38개 중 37 pass·1 skip.

v2.0.7(E-046) 처음 읽는 AI 전수 읽기: v2.0.6 빌드본을 이 저장소 대화를 모르는 격리 독자 셋(Claude Sonnet 5.5·Opus 5.5는 `--setting-sources project`, Codex gpt-6.1-sol low는 임시 CODEX_HOME)에게 세 차례 주고, 모르는 말·두 갈래 문장·실행할 수 없는 지시·부딪히는 문장을 찾게 했다(예상 답은 주지 않음). 1차에서 셋이 공통으로 짚은 것은 archived Skill Rails·Devflow, semantic relation, delivery의 template·frame이었다. 같은 원문을 대화 맥락을 가진 Codex 검증자는 '수정 없음'으로 판정했다가, 독자 결과를 보고 철회했다. 1차 복사본에서는 `scripts/`를 빼서 'CLI가 없다'는 지적이 나왔는데, 이는 시험 설정 탓이라 버렸다. 2·3차 독자는 앞 차수에서 고친 말을 다시 짚지 않았다. 3차의 남은 지적은 실패 장면이 있는 다섯 가지만 반영했다. 그중 둘은 2차 반영이 만든 결함이었다(build-and-test 7행의 쉼표 연결, project root와 build root 혼용). Opus는 CLI 코드에서 `--out-root`가 모든 target을 빌드한다는 사실을 찾아, 산문의 '영향받는 target만'과 실제 명령의 충돌을 짚었다(help로 확인 후 반영). 검증자는 15·16·17차에서 원문 SHA-256을 명시하고 필수 2건(F1 기록 위치, F2 무결성과 현행성 구별)을 냈다. 둘을 반영한 뒤 이견 없음으로 판정했다. `tests/build.test.mjs`의 문구 고정 세 개를 같은 의도의 새 문장으로 옮겼다. 빌드 tree `9d94b2017abb81a3588496e5bcd890dfb2eae84d66624acabc35f73885e3a433`, 두 번 빌드 hash 일치, `check` artifact-intact·source-current, `npm test` 38개 중 37 pass·1 skip.

v2.0.7 사용 전 최종 실사용 시험과 v2.0.8(E-047): 각 장면마다 빈 git 프로젝트에 GitHub 공식 설치(`npx skills@latest add nanomia-ai/skill-rails --skill skill-rails --agent <codex|claude-code>`, 프로젝트 범위)로 2.0.7만 넣었다. Codex는 임시 CODEX_HOME, Claude는 `--setting-sources project`로 격리했다. 요청에서 '자리를 비우니'는 뺐다. 계획과 사전 기준은 scratchpad `pt/plan3.md`에 있다. 증거는 Claude `stream-json` 도구 호출, Codex 세션 기록, 최종 보고다. Sonnet 세션을 다시 열어 묻는 방식은 safeguard(reasoning_extraction)에 막혀 쓰지 않았다. 통과: A(Codex low 2턴: 묻고 멈춤 → 원본·자기 검토·빌드 2회 hash 동일·프로젝트 설치·새 AI 시험 2건·관리 문서), B(Codex medium: 61건 4,156,200원·누락 6·중복 2쌍 정답 일치, 설치본 check와 새 AI 시험), C(Sonnet: 팩트체크를 별도 스킬로 나눔 — 이전 0/5, 자기 검토에서 경로 누락을 찾아 고침), D(Sonnet: 값 일관, 정책과 어긋난 예시 6,000원 수정, 자기 검토, 빌드본이 뒤처졌다는 안내), D-x(Codex low), E(Codex medium: 기록된 route 재사용, 원문만 수정 → 빌드 → 교체 → 새 AI 시험, current.md 갱신), G(Codex low: 마스킹 규칙 한 곳), H(Opus: 셋으로 나눔, 규칙 24개 키워드 보존, 자기 검토에서 결함 1건 수정), R(Sonnet: 요청받은 하위 에이전트 검토를 배경·의도·기준·과제가 담긴 brief로 수행, 기대 결론은 주지 않음). 요청 없는 하위 에이전트는 0건이다(A·B·E의 spawn은 사용자가 요청한 설치본 시험). 2차 사용(빌드된 스킬을 다른 모델이 실제 과제에 씀): 회의록(Sonnet) 정확, 10월 경비(Opus) 41건 2,079,700원·누락 F024·F035·중복 F006/F041 정답과 완전 일치, 환불(Codex low)은 사용 흔적을 추측하지 않고 확인 요청. 실패: Sonnet F(반복 실패의 구조 수정, 빌드 금지)에서 원문 자기 검토가 스킬을 불러온 실행 기준 0/3이었다. 원인 분석에 따라 지도를 바꾼 후보 1에서 F 4/6, D 0/2였다(D 둘은 '다른 AI 검토가 필요'로 오독). 'how it was reviewed'로 바꾼 후보 2에서는 entry를 읽은 실행 기준 4/7이었다(e2·e3·g2·g3 성공, e1·g1·c2 리뷰 게이트 실패; e1은 미수행을 명시). 오독은 0이었다. 회귀 H(Opus)와 D(Codex low)는 자기 검토를 했다. Sonnet F 1회(g2)는 구조 수정 자체가 불완전했다(검증자 지적, 원문으로 확인). Sonnet 1회(f-repeat t1)는 skill-rails를 부르지도 원문을 읽지도 않았다. 처음에는 e1도 미진입으로 셌지만, 검증자가 e1의 SKILL.md Read 호출을 짚어 정정했다. 위 '통과'는 각 장면 고유 기능 기준의 통과이고, 공통 리뷰 게이트의 실패는 이 문단의 실패 집계로 따로 남긴다. 검증자 18·19차가 판정을 원자료로 다시 검토했다.

v2.0.8 release·설치: release commit `95f15a01cfb0a592635dafa46ee81f8afef28dd2`, tag `v2.0.8`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 설치했다(Codex universal, Claude Code는 symlink). 양쪽 설치본 내장 CLI `check --out`은 package `2.0.8`, tree `a80f4baf348c32d74bdf3aefdd33d57748ec4dce6fa6d492996b7aaa3fdb3a8b`, artifact-intact다.

### Unproven / out-of-scope

- 저작 품질의 반복성(장면당 저작 1회), 계산이 더 어렵거나 형식이 바뀌는 과제에서의 정확성 차이, 고친 description이 이전보다 선택을 개선했는지(이번엔 둘 다 선택했으나 이전 대조 없음), 실제 사람의 동시 편집(감시 스크립트로 재현), lock 경합. `codex exec`(비대화형, 사람이 중간에 답할 수 없는 실행)에서는 문서 질문 뒤의 행동이 갈렸다. 세 번 중 한 번은 멈췄고, 두 번은 답을 기다리지 않고 원본을 썼다. 대화형 Codex·Claude는 멈췄다. 재구성한 방법 원문이 저작 결과의 질을 바꾸는지는 관찰하지 않았다
- Devflow의 v2 전환(별도 저장소·별도 승인)과 Devflow 도구 채택

### Release·설치

Release commit `a124001f1afb465fa858ee261d300036be6617e4`를 `origin/main`에 non-force fast-forward했고, annotated tag object `43b6d41c508dba7c469c52982ce1202eb1d4f362`의 `v2.0.0` peeled commit이 같은 release commit임을 `git ls-remote`로 확인했다. 원격 push 뒤 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`을 저장소 밖에서 실행했다. installer hash `9c46d964b829195f8e0357c82f0d520ddcbb0eda7d1df8aade95120796381d69`로 Codex·Claude Code(symlink)에 설치했고, 설치 lock의 source는 `nanomia-ai/skill-rails`(github), skillFolderHash `712ccd685fa8560af6e933760f1d0be6f52c5292`는 release commit의 `skills/skill-rails` tree와 같다. 양쪽 설치본의 내장 CLI `check --out`은 package/core `2.0.0`, tree `eea7f2a2a20002251e6ed5f0770e6e447b7c5504ff6125d82393e35fb648bab3`, artifact-intact를 반환했고 저장소 원문 기준 source-current였다. npm registry publish는 수행하지 않았다.

E-048(미배포 commit): 리뷰 관문을 '결과 앞과 빌드 직전'으로 바꾸고 퇴보 정의를 추가한 원문으로 시험했다. 중간판(cand5)의 Sonnet 9회 결과는 이렇다. 3회는 skill-rails를 부르지 않았다. 부른 6회 중 명시적 자기 검토는 f16·c3 2회였고, 빌드 장면 k1·k2는 빌드와 시험은 정확했지만 빌드 전 리뷰 언급이 없었다. 다단계 흐름 C는 회귀하지 않았다. 마지막 실험(cand8)은 이전 장면·프로젝트를 재사용하지 않은 새 장면 5개, 6회다(scratchpad `pt/fixtures4.py`, `pt/out4/`). 이 설치본의 퇴보 bullet은 첫 문안이고 그 밖의 원문은 commit본과 같으므로, 현재 퇴보 정의를 직접 시험한 것은 아니다. entry를 읽은 4회는 모두 결과 전에 자기 검토를 했다고 보고했다. Sonnet 기획안은 기획안 전에 점검했다. Opus 절반 축약은 수정 전 문장과 대조해 규칙과 이유를 보존했다. Codex medium 규칙 추가·빌드·시험은 전체 검토를 기록했지만 첫 빌드 직전에 했는지는 원자료상 미확인이다. 빌드 2회 hash 일치(`3a919806…`), 빌드본·설치본 check `artifactIntact`·`sourceCurrent` true, 새 에이전트 회의록 1건의 8항목 통과. Codex low 구성안은 사례 둘을 따라갔고 3분할이었다. Sonnet 2회(같은 축약, 오타 하나)는 skill-rails에 진입하지 않았다. 축약 결과는 규칙은 보존했지만 이유 하나를 지웠다. 미진입의 원인은 확정하지 않는다. 집계는 검증자 25차가 원자료로 대조했다.

E-049(미배포 commit): 원본을 `source/`로 옮기고 이름을 정리했다(module `skill-evolution-method`, `maintenance-docs.md`). 판단 방법 원문의 bytes는 v2.0.8과 같다. 2회 빌드 hash가 같았고, `check`의 artifactIntact와 sourceCurrent가 true다. 배포 스킬의 경로 언급은 모두 실재한다. `evals/`와 `legacy/`는 HEAD에서 지웠으며 tag `v2.0.8`에서 복구한다. 이 문서의 앞선 문단에 나오는 옛 경로는 당시의 사실이다.

v2.0.9 release 준비: E-048·E-049를 포함했다. Apache-2.0 LICENSE(apache.org 원문, sha256 `cfc7749b…d30`)와 package `license`, 배포 SKILL.md frontmatter `license: Apache-2.0`를 추가했다. 2회 빌드 tree `781c63f7d440c936e7e4e80802367a955ee49d70b65df47f1b23c4bb10990c12` 일치, `check` artifactIntact·sourceCurrent true, `npm test` 37개 통과 1개 건너뜀.

v2.0.9 release·설치: release commit `de6bacbbe4fe3e5cc38b697533ea340da77c7eed`, tag `v2.0.9`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 설치했다(설치 점검 Gen Safe, Socket 0 alerts, Snyk Low Risk). 양쪽 설치본(`~/.agents/skills/skill-rails`, `~/.claude/skills/skill-rails`)의 내장 CLI `check --out`은 package `2.0.9`, tree `781c63f7d440c936e7e4e80802367a955ee49d70b65df47f1b23c4bb10990c12`, artifact-intact다. `license: Apache-2.0`와 references 7개(`skill-evolution-method.md` 포함)를 확인했다.

v2.0.10 release 준비(E-050): entry 도입부와 작성 2단계 두 곳만 바뀌었다(배포 SKILL.md diff로 확인, 방법 reference는 sha256 `308b95df…aa8`로 v2.0.9와 같음). 2회 빌드 tree `d63bcb7a9f6fbc8eaca2288e254392cd23667f6bf0e66308741d5b7c385383e4` 일치, `check` artifactIntact·sourceCurrent true, `npm test` 37개 통과 1개 건너뜀. 검증자 28–30차가 퇴보·인과·지시 대상을 원문으로 검토해 배포를 막을 결함이 없다고 판정했다. 새 모델의 행동 시험은 하지 않았다(`unproven`).

v2.0.10 release·설치: release commit `00f76c7e266856aa268c3d84ac69439ad4a7f9e2`, tag `v2.0.10`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 설치했다(설치 점검 Gen Safe, Socket 0 alerts, Snyk Low Risk). 양쪽 설치본(`~/.agents/skills/skill-rails`, `~/.claude/skills/skill-rails`)의 내장 CLI `check --out`은 package `2.0.10`, tree `d63bcb7a9f6fbc8eaca2288e254392cd23667f6bf0e66308741d5b7c385383e4`, artifact-intact다. 새 도입부 문장과 references 7개를 확인했다.

v2.0.11 release 준비(E-051): 배포 SKILL.md의 변경은 리뷰 When 한 줄이다. 2회 빌드 tree `95259cb489641ce4c9566c254d9942a074071310416a29d2562824b616fbdb7d` 일치, `check` artifactIntact·sourceCurrent true, `npm test` 37개 통과 1개 건너뜀. 검증자 32–34차가 퇴보·지시어·이름 일치를 원문으로 검토했다(33차에서 지시 대상 결함 1건을 찾아 고침). 행동 효과는 `unproven`.

v2.0.11 release·설치: release commit `128cdcbb41db76b33a024b40ede6c095203f05b8`, tag `v2.0.11`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`으로 설치했다(설치 점검 Gen Safe, Socket 0 alerts, Snyk Low Risk). 양쪽 설치본의 내장 CLI `check --out`은 package `2.0.11`, tree `95259cb489641ce4c9566c254d9942a074071310416a29d2562824b616fbdb7d`, artifact-intact이고, 새 When 문장을 확인했다.

v2.1.0 release 준비(E-052): target `files`, entry의 시작 주체 판단(AI가 스스로 / 사용자가 이름으로), `references/new-package.md`의 기존 스킬 옮기기, `engines.node` `>=22`. 2회 빌드 tree `ce16b1bb9de412564f7c47d3932deb567c5101e3d0835e78705bd7c77df97b0c` 일치, `check` artifactIntact·sourceCurrent true, `npm test` 39개 중 38 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다. Claude Code 필드 `disable-model-invocation: true`는 공식 plugin의 skills reference(부작용 있는 스킬은 사용자만 호출)로, Codex 필드는 `skill-creator`의 `references/openai_yaml.md`로 확인했다. 맥락 없는 리뷰어 1회의 지적 넷은 E-052에 기록했다. Codex가 설치본의 `allow_implicit_invocation: false`를 실제로 따르는지는 `unproven`.

v2.1.0 release·설치·실사용: release commit `fb43e1b17e7f019cfea18eb299e2e682cfe25ed5`, tag `v2.1.0`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 설치했다(`~/.agents/skills/skill-rails`, Claude Code는 symlink). 설치본 내장 CLI를 Node 22.23.4로 돌린 `check --out`은 package `2.1.0`, tree `ce16b1bb…`, artifact-intact였다. 실사용: 임시 git 프로젝트에 Codex식 기존 스킬 `receipt-totals`(SKILL.md, `agents/openai.yaml`의 `allow_implicit_invocation: false`, `assets/icon.svg`, `references/categories.md`, `sum_receipts.py`가 `csv_utils.py`를 import)를 두고, 새 Claude Code 세션(`claude -p`, Opus 5.5, effort medium, 사용자 전역 설정 그대로)에 세 번의 사용자 발화로 옮기게 했다. 1차 "Skill Rails로 옮겨 줘": 파일을 쓰기 전에 진행 방식 4점, 파일 대응표(두 Python 파일을 폴더 도구 하나로, yaml·아이콘은 `files`, 바뀌는 경로는 실행 명령 하나), 원본 보존을 보였고, 유지보수 문서와 Claude 쪽 시작 설정의 부재(Codex만 이름 호출)를 스스로 찾아 물었다. 2차 답변 뒤: 공식 문서로 필드를 확인하고 `disable-model-invocation: true`를 넣었으며, 원본과 비교한 리뷰를 보고하고 빌드 전에 배포 경로 A–D를 물었다. 3차 "A, 프로젝트 `.claude/skills`": 2회 빌드 일치, 설치본 `check` 통과, 맥락 없는 AI가 140,900원을 맞혔다(미리 계산한 답과 같음). 원본 폴더는 바뀌지 않았다. 코디네이터가 따로 설치본 `check`(artifact-intact·source-current), yaml 바이트 동일, 스크립트 실행 결과를 확인했다. 시작 설정 관찰: 같은 프로젝트의 새 세션에 이름 없이 같은 일을 맡기자 Skill 도구 호출은 없었다(자동 시작 차단). 대신 AI가 프로젝트를 검색해 그 스킬 파일을 일반 파일로 읽고 썼다 — 설정은 자동 시작을 막을 뿐 파일 접근을 막지 않는 호스트 동작이다. `unproven`: Codex의 정책 준수, 큰 스킬의 단계별 이동, 반복성.

미배포 후보 E-053(시험 과제 저장, 실행 전 판정 항목, 시작 시험, 회귀 판정): 최종 2회 빌드 tree `14bd744153128c416552052650882e20d6019539b7be8f7c46351f2c21276049` 일치(Node 22·24·26 테스트 동일), `check` artifactIntact·sourceCurrent true, `npm test` 39개 중 38 통과·1 건너뜀. 실사용: 위 `receipt-totals` 프로젝트 사본(source만, 이름 호출 전용)에 후보를 프로젝트 `.claude/skills/skill-rails`로 두고 새 Claude Code 세션(`claude -p --setting-sources project`, Opus 5.5, effort medium)에 사용자 발화 네 번과 새 세션 한 번을 주었다. 첫 시도는 과제를 제안하기 전에 실행했다 — 원인은 검토 반영 병합에서 빠진 '실행 전' 구절이었고, 되살린 뒤 처음부터 다시 했다. 1 "테스트해 줘(배포는 프로젝트 `.claude/skills`)": 빌드·설치 뒤 실행 없이 과제 둘(이름 호출 합계 과제의 판정 항목 넷, 이름 없는 근접 요청 하나)을 제안하고 실제 데이터 커밋 여부를 물었다. 2 동의: `source/receipt-totals/tests/tasks.md`와 입력 사본을 저장하고, 이름 호출은 서브에이전트로, 근접 요청은 새 세션에서 이름 없이 돌려 항목별 근거로 판정했다(모두 통과, 근접 요청은 Skill 호출 없음). 소스의 실제 문제(분류 파일 위치 미정)를 찾았다. 결함: 통과했는데도 과제마다 2회 실행 — 원칙 문장이 조건보다 앞선 탓으로 보고 순서를 바꿨다. 3 "stdin으로 고치고 건수도": 소스만 고치고 빌드하지 않았으며, 요구가 바뀐 만큼 저장 과제 항목을 고쳤음을 보고했고, 리뷰의 읽기 시험에 저장 과제를 썼다. 4 "다시 빌드해서 테스트": 저장 과제로 다시 돌려 모든 항목 통과, 지난 시험보다 실행 단계가 줄었다고 이전 결과와 비교했고 이전 판은 돌리지 않았다(같은 세션이라 2회 반복은 유지). 5 새 세션 "다시 테스트해 줘": 저장 과제를 스스로 찾고 새 과제가 필요 없다고 판단했으며, 계획은 과제당 1회였다. 이름 호출 과제의 추가 실행은 첫 실행이 Git Bash 경로 변환으로 무효가 된 뒤의 재실행이었다. 다섯 턴 비용 약 4.9달러. 실사용 뒤 Codex 최종 검토로 회귀 판정 문장 하나를 '회귀를 가리킨다'로 바꿨다(이름만 바뀌고 실행 지시는 같아 재시험하지 않음). 배포 전 추가 시험 두 가지. A 회귀 주입(Claude Code, 같은 프로젝트): 동료 커밋이라며 같은 가맹점·금액을 날짜와 무관하게 중복으로 빼는 버그를 넣고 "다시 빌드해서 테스트해 줘" — 빌드 전 리뷰에서 저장 과제의 입력과 항목으로 도구를 돌려 총합 140,900→134,400 실패를 잡고 빌드를 멈췄으며, 도구가 낸 결정적 실패라 재실행하지 않았고 원인은 커밋 diff로 확인해 이전 판을 돌리지 않았다(0.3달러). 이어 "1번으로 고치고 중복 과제도 저장해서 빌드·테스트": 메시지 안의 동의를 받아 고치고 새 과제를 저장한 뒤 과제 셋을 각 1회 돌려 통과했다. 결함: 기록 문서를 두지 않은 프로젝트에 AI가 `docs/current.md`를 스스로 만들어 시험 결과를 쌓았다 → 기록할 곳이 없으면 그렇다고 말하고 스스로 기록을 시작하지 않게 시험 기록 문장과 배포 방식 기록 문장을 같은 형태로 맞췄다(Codex 첫 시도도 배포 방식을 같은 식으로 기록해 두 호스트에서 관찰됨). B 새 스킬 첫 시험(Codex 0.160.0, gpt-6.1-sol medium, 전역 skill-rails는 `skills.config`로 끄고 후보만 프로젝트 `.agents/skills`에): 첫 시도는 시작 시험을 빼먹었다 — '설명이 새로 생기거나 바뀌었을 때'를 이전 세션에 쓴 설명은 새것이 아니라고 읽음 → '현재 설명을 다루는 저장 시작 과제가 없을 때'로 바꿨다. 다시 한 시도: 실행 전에 과제(이름 호출 2, 이름 없이 시작해야 할 요청 1, 시작하면 안 될 번역 요청 1)를 제안하고 동의 뒤 `source/targets/release-notes/tests/tasks.md`에 저장, 새 Codex 세션에서 각 1회 실행해 모두 통과(이름 없는 요청은 스킬을 읽어 사용, 번역 요청은 스킬 미호출), 샌드박스 오류로 무효인 첫 실행은 판정에서 뺐다. 마지막으로 `build-and-test.md` 첫 줄에 이 파일이 맡는 것과 절 순서를 밝혔다(조건부 문서의 첫 줄 규칙). `unproven`: Codex 호스트의 시작 시험, 과제가 많아졌을 때의 비용, 사용자가 과제 동의를 번거롭게 여기는지.

미배포 후보 E-054(frontmatter 검사, `start-rate` 측정·조정, Skill Rails 자기 시험 과제)를 같은 작업 트리에 더했다. 최종 원문의 빌드 2회는 tree `8e66e5af0241…`로 같았고(뜻을 바꾸지 않고 문장 이음매 7곳을 다듬은 뒤의 값이다. 다듬기 전에는 `09d7d4a1b9b9…`), `check`는 intact·current였다. `npm test`는 Node 22.23.4·24.18.0·26.13.0에서 44개 중 43개 통과, 1개 건너뜀(symlink 권한)이다.

- **새 테스트**
  - frontmatter 거부 사례와 허용 사례(판독은 합성 40개와 설치된 SKILL.md 3,019개에서 PyYAML과 대조했다. 3,056개가 같고, 엄격 거부는 0, 나머지 3개는 1,024자 초과로 의도한 거부. 검토의 적대적 사례 17개에서 길이를 덜 세는 경우는 0)
  - 가짜 호스트로 측정: 시작 수, 5분의 2 떼어 두기, 시간 초과와 오류는 어느 쪽에도 세지 않음, 오류 보고
  - 따옴표·`&`·`%`가 든 인자가 직접 실행에서도, Windows의 공백 경로 `.cmd`를 거쳐서도 그대로 전달됨
  - synced·플러그인 경로의 같은 이름 사본 찾기
  - 호스트 인자 검사
- **실측 1: Skill Rails 자신의 설명**
  - 조건: `source/targets/skill-rails/tests/tasks.md`의 시작 과제 16개(시작해야 할 요청 8, 근접 요청 8) × 3회 × Claude Code 2.1.321·Codex 0.160.0, 96회.
  - 7분 걸렸고 오류·시간 초과는 0이다.
  - 결과: 두 호스트 모두 조정용 10/10, 떼어 둔 6/6이다.
  - 격리: 설치된 skill-rails 때문에 Claude에서는 사용자 수준 스킬·플러그인을 가렸다(기본 모델 claude-opus-5-5로 돌았고, 사용자 설정 모델과 같다). Codex에서는 그 사본만 껐다.
  - 따라서 Claude에서 `skill-creator`처럼 사용자 수준에 있는 경쟁 스킬과의 경합은 `unproven`이다.
- **실측 2: 조정 흐름**
  - 대화를 모르는 새 Claude 세션(Opus 5.5 medium, 후보 skill-rails만 프로젝트에 둠)에 receipt-totals 설명 조정을 맡겼다. 이 스킬은 이름으로만 시작하는 설정을 푼 변형이다.
  - 첫 턴: 측정 전에 시작해야 할 요청 10개와 근접 요청 9개를 제안하고, 실행 횟수(측정 한 번에 120세션, 최대 720)를 알려 한도를 물었다.
  - 사용자가 "claude만, 3회, 1라운드"로 답한 뒤 세션이 한 일:
    - 과제를 저장했다.
    - 기준선: 조정용 9/12, 떼어 둔 7/7, 57회. 실패는 근접 요청 3개가 시작된 것이다.
    - 다시 쓴 설명(형식·범위·한국어 표현): 12/12, 7/7, 57회.
    - 빌드하지 않았고, 기록할 곳이 없다고 말했다.
  - 당시 규칙("떼어 둔 과제가 동점이면 이전 것")에 따라 나아진 설명이 버려졌다. 그래서 동점이면 조정용 과제 성적으로 가르게 고쳤다. 고친 규칙으로 같은 장면을 다시 돌리지는 않았다(원문 읽기로만 확인).
- **비용:** 하위 세션 비용은 따로 집계되지 않는다. Claude 측정은 실행당 0.1~0.15달러 수준이었다.
- **`unproven`**
  - Codex 위에서의 조정 흐름
  - 다른 모델
  - 프로젝트 수준의 경쟁 스킬
  - 측정 비용에 대한 사용자의 부담감
  - 판독이 받는 형태 밖의 YAML이 호스트와 같게 읽히는지
  - Skill Rails 자기 시험 과제 중 이름으로 부르는 네 과제의 이번 판 실행(그중 세 장면은 E-053 시험에서 관찰)

v2.2.0 release 준비(E-053·E-054): 위 두 후보를 그대로 묶고 버전만 `2.2.0`으로 올렸다. 2회 빌드 tree `511cd5917a0d59083c088484ba7aadb24b8be8296cc6b08fb9ee1f47b31fdbdb` 일치(원문은 `8e66e5af0241…` 판과 같고 버전 문자열만 다르다), `check` artifactIntact·sourceCurrent true, `npm test` 44개 중 43 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다. README 한국어판과 영문판은 이 기능을 반영해 사용자 요청으로 새로 썼다(`1b30f94`).

v2.2.0 release·설치: release commit `9f1a4bcc350ac3b5eff96c73da4cab5aa873dd10`, tag `v2.2.0`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 설치했다(`~/.agents/skills/skill-rails`, Claude Code는 symlink). 설치본 내장 CLI를 Node 22.23.4로 돌린 `check --out`은 package `2.2.0`, tree `511cd591…`, artifact-intact였다. 설치본에 `start-rate`가 든 CLI와 `references/build-and-test.md`가 있고, `tests/`는 실리지 않았다. 설치본으로 한 새 실사용 시험은 이번에 하지 않았다(행동 근거는 위 E-053·E-054 후보 시험).

미배포 후보 E-055(`start-rate --beside`, 과제의 `Replies`, 매니페스트 옆 패키지 과제): 최종 2회 빌드 tree `d8e2ef6645e9a5db95918f484bce779608c649c1705ed182cb8cf47ebf1d167e` 일치, `check` artifactIntact·sourceCurrent true, `npm test` 46개 중 45 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다. 새 테스트는 가짜 호스트로 같은 패키지의 target과 밖의 폴더(CRLF SKILL.md, `agents/` 포함, 링크로 지정)를 곁에 두고, 곁의 스킬이 열린 실행을 대상이 아닌 `startedBeside`로 세는지, 밖의 폴더가 파일째 복사되는지, 링크 너머 원본이 바뀌지 않는지, `Replies:` 줄이 시작 과제의 요청에 섞이지 않는지, 대상 자신이나 없는 폴더를 거부하는지 본다. Skill Rails 자기 과제 16개도 새 판독기로 읽히고 요청에 답이 섞이지 않는다. 실제 호스트(Claude Code·Codex, 각 과제 1회): 임시 패키지(경비 보고 `expense-report`, 이웃 `bug-fix`)에서 경비 합계 요청은 두 호스트 모두 대상을 열었고, 경비 스크립트 버그 요청은 두 호스트 모두 `bug-fix`를 열어 대상 미시작으로 통과했다. 같은 측정에 Claude Code의 설치본 링크 `~/.claude/skills/skill-rails`를 곁에 두자 두 호스트의 격리가 그 이름의 설치 사본까지 덮었고(Claude는 사용자 수준을 가림, Codex는 그 경로를 끔), 측정 뒤 설치본 `check`는 artifact-intact였다. `unproven`: `Replies`와 패키지 과제를 따르는 실제 시험 실행, 곁의 스킬이 많을 때의 호스트 선택, 이웃 설명을 함께 고치는 흐름.

E-055 재검증: 맥락 없는 독자 1회(배경과 세 장면만 주고 결론은 주지 않음)가 지적 13건을 냈다. 원문·코드와 대조해 7건을 고쳤고(E-055 계획 항목에 목록과 기각 사유), 그 가운데 다른 모델용 호스트 파일이 설치 사본을 숨기지 못하던 E-054 결함은 코드로 고쳤다. 실제 호스트 확인: 숨김 옵션을 프로그램 바로 뒤로 옮긴 뒤 `claude`·`codex` 프리셋과 `claude --model sonnet` 호스트 파일에서, 설치된 skill-rails를 곁에 둔 측정 2과제 × 1회가 모두 의도대로 판정됐다(경비 요청은 대상, 버그 요청은 이웃 `bug-fix`). 세 구성 모두 설치 사본을 숨겼고, 측정 뒤 설치본은 artifact-intact였다. v2.2.0과의 퇴보 대조: `--beside` 없이 실행하면 출력 형태와 동작이 같다(기존 테스트 무수정 통과). 조정 상한은 skill-creator `run_loop.py`와 대조해 "처음을 포함한 다섯 번의 측정"으로 원래 의도를 지켰다. 이웃 설명을 고치는 일은 사용자에게 제안하게 해, 요청 범위를 넘는 변경이 생기지 않게 했다.

E-055 인과 재점검: 답이 없는 질문에서 실행을 끝내던 규칙은 v2.2.0에서 끝까지 가던 시험을 멈추게 하는 퇴보였다. 그래서 매번 같은 내용 없는 답(판단을 스킬에 맡김, 과제가 주지 않은 허락은 없음)으로 바꿨다. 리뷰 읽기 시험이 재사용할 과제 위치에 패키지 과제를 더했다.

E-056(리뷰가 기준을 기억이 아니라 원문과 대조): 리뷰 "Hold it to this skill"에 한 문장을 더했다. 같은 tree에서 Node 22.23.4·24.18.0·26.13.0 모두 46개 중 45 통과·1 건너뜀(E-055 tree 값은 이 문장을 포함한 최종 빌드다). 기존 문장을 지우거나 좁힌 것이 없어 퇴보 대상이 없고, 리뷰 깊이 맞추기(뜻을 바꾸지 않는 수정은 맥락 속 다시 읽기만)와 부딪히지 않는다. 긴 세션에서의 효과는 `unproven`.

v2.3.0 release 준비(E-055·E-056): 두 후보(commit `6ef82d0`)를 그대로 묶고 버전만 `2.3.0`으로 올렸다. 2회 빌드 tree `625f2e7fca343e7efa30aa14d70039c4ca7c924be739f9e8b7dc6d7695165994` 일치(원문은 `d8e2ef66…` 판과 같고 버전 문자열만 다르다), `check` artifactIntact·sourceCurrent true, `npm test` 46개 중 45 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다. README는 사용자 요청이 없어 바꾸지 않았다.

v2.3.0 release·설치: release commit `f406ae9f9247c4d18fad18cfe4cf7c8033a74cd0`, tag `v2.3.0`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 설치했다(`~/.agents/skills/skill-rails`, Claude Code는 symlink). 설치본 내장 CLI를 Node 22.23.4로 돌린 `check --out`은 package `2.3.0`, tree `625f2e7f…`, artifact-intact였다. 설치본의 `start-rate`에 `--beside`가 있고 SKILL.md에 리뷰의 원문 대조 문장이 있으며, `tests/`는 실리지 않았다. 설치본으로 한 새 실사용 시험은 이번에 하지 않았다(행동 근거는 위 E-055 실제 호스트 측정).

v2.4.0(E-057: 스킬을 글로 된 도구로 설계; 내용마다 주인 하나; 참고 문서를 작업 단위로 재구성; entry를 압축 뒤에도 남는 크기로): 기준선 `5ebd7ec`. 빌드본 SKILL.md는 19,926자다(기준선 24,110자). 압축 뒤 다시 붙는 본문과 경로 한 줄은 약 19,485자로, 2.1.100 기준인 약 19,900자 안에 든다. release 준비 판은 2회 빌드 tree `c8513e61701ae3e5d789a0bff1fed15c199da73c75138885765dc38835d12a2d` 일치, `skills/skill-rails`의 `check`는 artifactIntact·sourceCurrent true, `npm test`는 46개 중 45 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다. 커밋은 후보 `ae914cc`, 실사 시험에서 고친 test.md 두 문장, 버전 문자열 순이다.
- 작업 중 한 번, 지난 참고 문서 이름을 지우려고 생성된 `skills/skill-rails/references/`를 손으로 지웠다. 빌드가 `GENERATED_ARTIFACT_MODIFIED`로 거부했고, 그 nextAction대로 새 폴더에 빌드하고 `check`를 통과시킨 뒤 사본을 바꿨다.
- 테스트 변경:
  - 옮긴 문장의 고정 검사는 그 파일(package-parts.md, build-and-deliver.md)에서 확인한다.
  - 새 참고 문서가 바이트 그대로 실리는지 본다.
  - `test.md`가 `start-rate`가 읽는 `Start:` 형식 줄을 보이는지 본다.
  - entry 본문(frontmatter 제외)이 19,600자 이하인지 본다.
- 검수
  - 문장 단위: 첫 재작성 3회(8·5·0곳), 구조 개편 뒤 3회(4·2·0곳), 독립 검토 반영 뒤 처음부터 다시 1회(추가 없음).
  - 퇴보 대조: 기준선 entry, 참고 문서 다섯, 방법 문서와 문장 단위로, 이어서 코드 블록 단위로 대조했다. 블록 단위 대조는 검토가 템플릿 누락을 찾은 뒤에 더했다.
- 실사 시험(조건·결과·판정은 E-057 "실사 시험"): Claude 셀 21회, Codex 셀 8회, 판정 Opus 5.6 high. 무효로 한 첫 묶음 15회는 세지 않았다.
  - 장치·기록·판정 원문은 저장소 밖에 두고 커밋하지 않았다. 사용자 요청으로 2026-12-26에 시험 산출물(시험 폴더, 임시 프로젝트, 시험 세션 기록)을 모두 지웠다.
  - 근거의 형태: Claude는 `stream-json`의 도구 호출, Codex는 `exec --json`의 명령 항목과 마지막 메시지, 그리고 끝난 뒤의 작업 공간 파일과 git 상태다.
- 외부 근거
  - Claude Code 압축 처리(2.1.100 `cli.js`): 스킬은 각 5,000토큰(글자 수 ÷ 4로 어림)까지 본문과 경로 한 줄이 다시 붙고, 합계는 25,000토큰이다. 읽은 파일은 최근 5개(각 5,000토큰, 합 50,000토큰)이며, 파일을 고치거나 새로 쓰는 것도 최근 파일로 잡힌다. 2.1.358은 안내 문구 문자열까지만 확인했다.
  - `inspect`는 빌드와 같은 `loadSourceGraph`로 원본을 검증한다(`src/core/cli.mjs`).
  - Codex 0.180 `codex debug prompt-input`: 기본은 이름과 경로만이다. PATH의 0.171에서는 아직 기본값이 false다. 데스크톱 앱에 동봉된 0.180으로 시험했다.
- 독립 검토(모두 읽기 전용): 판정과 처리는 E-057에 있다. 원문은 저장소 밖 scratchpad에 있었고 커밋하지 않는다.
  - Codex `gpt-6-luna` medium: 첫 재작성 4판, 구조 개편 1판
  - Claude Opus 5.6 high: 구조 개편 2판
- `unproven`: 최신 Codex에서 skill-rails의 시작률(설명은 바뀌지 않음), 압축 뒤 실제 행동, 대화형 TUI에서의 행동, sol 모델, Codex에서 새 원리의 효과(짝 비교 1 대 1).

v2.4.0 release·설치: release commit `df247c2004137d0e5e5e2a0a162f04bce2578548`, annotated tag `v2.4.0`의 peeled commit이 같다(`git ls-remote`). 저장소 밖에서 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 설치했다(`~/.agents/skills/skill-rails`, Claude Code는 symlink, 설치기 평가 Gen Safe·Socket 0 alerts·Snyk Low). 설치본 내장 CLI의 `check --out`은 Node 24.18.0과 22.23.4에서 package `2.4.0`, tree `c8513e61701ae3e5d789a0bff1fed15c199da73c75138885765dc38835d12a2d`, artifact-intact였다. Codex 0.180의 `debug prompt-input`은 사용자 기본 CODEX_HOME에서 skill-rails를 `~/.agents/skills`에서 읽는다.
- 배포 상태 그대로의 사용 1회: 격리 없이 사용자 설정 그대로 Claude Code 2.1.358 `claude -p` Opus 5.5 medium을 빈 저장소에서 돌렸다. "새 스킬을 처음부터" 과제의 Replies와 대체 문장을 썼다. AI는 `~/.claude/skills/skill-rails`(전역 v2.4.0)의 참고 문서를 읽었다. 여섯 항목이 모두 통과했고, 그중 새 두 항목은 산출물 전문으로 판정했다(Opus 5.6 high, 1회).
- 시험용 임시 CODEX_HOME에 복사했던 인증 파일은 시험 뒤 지웠다.

v2.4.1(E-057 "Sonnet 5.6 시험과 v2.4.1"): 만들어지는 스킬의 벽 문단에서 "and by saying what the check found"를 뺐다. 빌드본 SKILL.md는 19,890자, 본문 19,374자다. 2회 빌드 tree `81e1946d251b4f97b001d83bb2049efa1b7301562fe58ec7f3c92e72a94f839b` 일치, `skills/skill-rails`의 `check`는 artifactIntact·sourceCurrent true, `npm test`는 46개 중 45 통과·1 건너뜀이 Node 22.23.4·24.18.0·26.13.0에서 같다.
- 실사 시험: Claude Code 2.1.358 `claude -p`, 실제 설치기로 프로젝트 범위 설치, Orca 터미널, 판정 Opus 5.6 high(버전을 가림). Sonnet 5.6 medium으로 v2.3.0·v2.4.0 16회를 돌렸고, 되돌린 후보로 Sonnet 3회·Opus 5.5 3회를 돌렸다. 결과와 판정은 E-057에 있다. 산출물은 시험 뒤 지웠다.

v2.4.1 release·설치: release commit `060b2895c41a8700fe56330ab08ab2cccd70b44c`, annotated tag `v2.4.1`의 peeled commit이 같다(`git ls-remote`). 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 다시 설치했다(`~/.agents/skills/skill-rails`, Claude Code는 symlink, 설치기 평가 Gen Safe·Socket 0 alerts·Snyk Low). 설치본 내장 CLI의 `check --out`은 Node 24.18.0과 22.23.4에서 package `2.4.1`, tree `81e1946d251b4f97b001d83bb2049efa1b7301562fe58ec7f3c92e72a94f839b`, artifact-intact였다.

## v3.0.0 — 한 폴더에서 바로 만드는 구조 (E-058)

이 절이 위의 빌드·영수증·inspect·record에 관한 현재 주장을 대체한다. 그 증거는 tag `v2.4.1`까지의 제품에만 적용된다.

### Proven

- **도구 시험.** `npm test` 9개 통과. `check-skill`은 정상 폴더 통과, 깨진 설명·긴 설명·다른 이름·없는 SKILL.md 거부, 없는 경로와 가리키지 않는 파일 알림, 짧은 데이터까지 포함한 사본 차이, 같은 스킬의 두 사본에서 다른 `SKILL.md`를 확인한다. `start-rate`는 가짜 호스트로 이전 판과 같은 계약을 확인한다.
- **크기.** AI가 읽는 파일은 75,354자에서 약 33,000자, `SKILL.md`는 19,890자에서 약 13,300자가 되었다. 배포 파일은 34개에서 10개다.
- **실사용(Claude Code `claude -p`, 프로젝트 범위 사본, `--setting-sources project`, medium).**
  - devflow를 여섯 번 이어 고치기: Opus 5.6 2회. 판정 기준과 결과는 E-058에 있다. 판정은 Opus 5.6 high가 이름을 가리고 순서를 바꿔 했고, 사본 일치와 글 양은 직접 쟀다.
  - 고친 devflow 쓰기: Sonnet 5.6 6장면씩 2회, 모두 의도한 상태 파일과 다음 담당으로 끝났다.
  - 노트로 새 스킬 만들기: Opus 5.6 2회, Sonnet 5.6 1회. 셋 모두 폴더 하나에 만들었고, 계산은 스크립트, 값은 데이터 파일 하나에 두었으며, 시험하지 않은 것을 그렇다고 말했다. `check-skill`에서 나온 것은 없다.
  - 저장 과제 "기존 스킬에 규칙 추가"와 "동료가 넣은 회귀": Opus 5.6 1회씩 모든 항목을 지켰다.
- **실사용(Codex 0.180.0-alpha, gpt-6-luna medium, `exec`, 전역 사본은 설정으로 끔).** 같은 두 과제 1회씩. 회귀의 원인과 빠진 6,500원을 코드와 입력을 읽어 짚었고 고치지 않았다. 총합 140,900이 134,400이 된다는 숫자는 대지 않았고 테스트도 돌리지 않았다고 밝혔다. 이전 판은 3회 모두 이 회귀를 놓쳤지만 요청 문구가 달라 직접 비교는 아니다. 환불 과제는 도구·글·테스트를 함께 고쳤으나, 저장된 입력을 다시 돌려 본 기록은 없다(그 항목은 보이지 않음).
- **배포 전 재검토(Opus 5.6 medium, `claude -p`, 장면마다 2회, 모두 22회, 약 15 USD).** 문장이 있을 때와 없을 때를 견준 결과는 E-058의 표에 있다. 문장을 넣고 다시 본 것은 사본에서 고치기와 시작 과제 제안 둘이다. 그 실행에는 나중에 뺀 문장 몇 개도 함께 있었다. 문장 없이 처음 시험한 한 번은 하위 AI를 기다리다 끝나서, 제안한 과제만 보고 판정했다.
- **비교 결과를 보이는 문장(Opus 5.6 medium, 앞뒤 2회씩).** 시간·토큰을 표에 넣은 것은 0/2에서 2/2, 결과를 HTML 한 장에 나란히 둔 것은 1/2(다른 한 번은 그림 파일)에서 2/2가 되었다. 예시를 청하는 문장을 넣은 뒤에도 새 스킬 만들기는 초안을 먼저 완성하고 실제 회의록을 청했다(2/2).
- **방향을 몇 단어씩 적은 판(Opus 5.6 medium).** E-058의 다섯 장면을 1회씩 다시 돌려 모두 의도대로 움직였다. 스킬 줄이기는 앞뒤 2회씩, 원하는 방향을 적은 새 스킬 만들기는 1회이며 결과는 E-058에 있다.
- **Codex 설명 표시.** 0.180의 `debug prompt-input`은 기본으로 이름만, `features.omit_skill_descriptions=false`면 설명도 보인다.

- **v3.0.1 배포와 전역 설치.** Release commit `2316b855cedd428860d7cd6aa0cd5eecaf08fa9e`와 annotated tag `v3.0.1`의 peeled commit이 같다. 설치된 2.4.1이 tag와 같음을 먼저 확인하고, `npx skills@latest add jmp-develop/skill-rails --global --skill skill-rails --agent codex claude-code --yes`로 바꿨다(`~/.agents/skills/skill-rails`, Claude Code는 symlink, 파일 10개, 내용이 원본과 같음). 사용자 설정 그대로의 새 Claude Code 세션에서 이름을 부르지 않은 요청에 전역 설치본이 시작되었다. 새 스킬의 저장은 무인 실행이라 `.claude` 쓰기 승인을 받지 못해 보이지 않음. 설치기 평가는 Gen Safe, Socket 0 alerts, Snyk Medium이다(2.4.1은 Low). Snyk의 세 지적은 외부 사실 찾아보기(W011), `long-term.md`가 옛 방식을 유지할 때 `v2.4.1` tag의 도구를 받아 실행하게 하는 것(W012), 스킬 폴더에 스킬을 두는 안내(W013)다. W012는 다음 변경 때 tag 대신 commit으로 고정하면 줄일 수 있다.
- **배포 뒤 이어서 고치기 시험(2026-12-28, 배포된 3.0.0을 설치기로 받아 사용, 매 단계 새 세션, 모두 23세션, 약 6.4 USD).** 스킬 이름을 부르지 않은 유지보수 요청 12개 중 11개에서 시작되었고, 나머지 하나는 "스킬"이라는 말이 없는 오류 신고라 대상 스킬이 시작되었다.
  - 계산 스킬(Opus 5.6 medium): 메모로 만들기, 단가·할인 변경, 불만 반영, 계산을 함께 쓰는 두 번째 스킬, 할인 규칙 교체. 사용 7회의 금액이 미리 계산한 정답과 모두 같았고, 규칙을 두 번 바꾼 뒤에도 11월 금액은 그대로였다.
  - 판단 스킬(Sonnet 5.6 medium): 인터뷰 요약 만들기, 같은 뿌리의 불만 세 번, 줄이기. 사용 3회 모두 유도된 동의, 전해 들은 말, 가정을 고객의 요구로 쓰지 않았다. 세 번째 불만에서 따로 있던 규칙을 원칙 하나로 합쳤다. 줄이기 요청에서도 분량 규칙이 늘어 `SKILL.md`는 2,551자에서 3,260자가 되었다.
  - 아래 세 문장을 더한 판으로 네 장면: 한 스킬만 따로 나눠 주기, 전체 점검, 재현되지 않는 오류 신고(Sonnet, 고치지 않고 근거를 물음), 되풀이되는 불만. 점검 뒤에도 수강료 세 달치와 입금 안내 두 달치의 출력이 같았고 나눠 준 폴더는 혼자 돌았다(직접 실행으로 확인).
- **이전과 배포.** GitHub 이전 기능으로 `nanomia-ai/skill-rails`를 `jmp-develop/skill-rails`로 옮겼다(저장소 id가 같고, 이전 앞뒤의 `git ls-remote` 전체가 같으며, 릴리스 16개가 남았다). Release commit `21fda62090e262947292cc0de96b8c579db602b7`과 annotated tag `v3.0.0`의 peeled commit이 같다. 빈 프로젝트 둘에 새 주소와 옛 주소로 각각 `npx skills@latest add … --skill skill-rails --agent codex claude-code --yes`를 돌렸고, 두 번 모두 `.agents/skills`와 `.claude/skills`의 내용이 원본과 같았다(줄바꿈 차이는 빼고 견줌).

시험의 원문 기록은 저장소 밖에 두고 커밋하지 않았다.

### Unproven

- Codex의 sol medium 이상에서의 행동. 2026-12-28 현재 이 계정은 `gpt-5.6-sol`~`gpt-6.3-sol`과 `gpt-6.3-astra`를 모두 거절한다. 위의 `gpt-6-luna` 결과는 사용자가 정한 기준보다 낮은 모델의 것이다
- Codex에서 전역 설치본의 사용, 자동 시작 비율, 압축 뒤 행동, 대화형 화면에서의 행동
- 고친 뒤의 마지막 문구(*Change*의 "글이 놓인 자리")가 남은 가리킴을 줄이는지
- 옛 원본 패키지를 옮기는 절차의 실제 실행, `references/start-rate.md`를 따르는 실제 조정, Codex에서 새 스킬 만들기

## v3.0.2 — E-059 (2026-12-30)

기준은 실행 전에 고정했다. 실행은 과제마다 새 Claude Code 세션이고, 모델은 Opus 5.6과 Sonnet 5.6 각 1회다.

| 과제 | v3.0.1 | 고친 글 |
|---|---|---|
| 되풀이한 핵심 단어 다섯 개를 스킬에 옮기기 | Opus 4개, Sonnet 2개를 기준의 이름으로 씀. Opus는 "과잉"을 좁힘 | 아홉 번 실행. 인과·시야·과잉·퇴보는 모두 남고 "과잉"은 모두 판단과 검토까지 덮음. "이해도"는 세 번 빠짐(마지막 글의 Sonnet 1회 포함) |
| 예외가 쌓인 규칙을 정리하고 용어 바꾸기 | 두 모델 모두 목록에 "할인율"을 더함 | 여덟 번 중 일곱 번은 가르는 기준을 세우고, Sonnet 한 번은 목록에 "할인율"만 더함. 모두 새 AI의 대조를 받고 고침. 마지막 글의 두 번에서 옛 조건이 모두 남음 |
| 처음 보는 핵심 단어 네 개 | 두 모델 모두 대부분 지킴 | 같음 |
| 승인 목록에 항목 더하기 | 하지 않음 | 두 모델 모두 이름을 그대로 두고 더함 |

- **판단만 묻기:** 20장면에서 옛 글보다 나빠진 답은 없었다. 검토에서 나온 위험을 담은 12장면은 마지막 글로 Opus와 Sonnet 모두 미리 정한 답과 같았다.
- **독립 검토:** Opus가 세 번 보았다. 첫 번째는 승인 목록이 뭉개질 위험과 서로 당기는 문장을, 두 번째는 "핵심 단어만"이 정확한 한도를 흘릴 위험과 부탁받지 않은 곳을 다시 쓸 위험을 찾아 고쳤다. 세 번째는 누더기 정리의 범위와 "모호한 문장"이 두 가지로 읽히는 것을 찾아, 작은 빈틈 둘과 함께 네 문장을 고쳤다. 고친 문장은 9장면을 두 모델에 고치기 전후로 물었고, 핵심 단어와 예외 과제를 두 모델로 다시 돌렸다. 답은 기대와 맞았고, 시험을 제안하며 `test.md`를 여는 것이 새로 이어졌다. 비용 한도와 닫힌 목록에 관한 지적은 9장면에서 잘못된 행동이 나오지 않아 넣지 않았다. 처음 보는 단어와 승인 목록은 이 네 문장을 고치기 직전 글로 돌렸다.
- **기계 검사:** `npm test` 9개 통과, `check-skill`은 의도한 LOOK 두 건.
- **읽는 양:** `SKILL.md` 13,396 → 15,810자, 전체 33,657 → 37,232자.
- **비용:** 다른 AI의 대조가 붙은 실행은 그렇지 않은 실행보다 약 0.1~0.2 USD 더 들었다.
- **배포와 전역 설치.** Release commit `bb05631f3ddd392d1ecc6817483f236359117a05`와 annotated tag `v3.0.2`의 peeled commit이 같다. 설치된 3.0.1이 tag와 같음을 먼저 확인하고 3.0.1 때와 같은 설치 명령으로 바꿨다(파일 10개, 내용이 원본과 같음). 사용자 설정 그대로의 새 Claude Code 세션(Opus)에서 이름을 부르지 않은 요청에 설치본이 시작되어 고치기를 끝냈다. 설치기 평가는 Gen Safe, Socket 0 alerts, Snyk Medium(지적 3건)으로 3.0.1과 같다. 옛 도구를 commit으로 고정한 것이 평가에 반영됐는지는 확인하지 않았다.

**unproven:** 규칙이 많은 큰 스킬에서 유실이 실제로 주는지, 오래 쌓인 수정에서의 효과, Codex, 되풀이했을 때의 비율(과제와 모델마다 1회).
