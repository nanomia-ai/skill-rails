# Skill Rails greenfield 구현 변화 기록

문서 상태: 구현 중 갱신하는 가변 기록

이 문서는 동결된 최초 기획과 상세 개발 계획을 수정하지 않는다. 실제 구현에서 관찰한 차이, 영향을 받는 결정·계약·milestone, 보존할 목적, 선택과 검증을 기록한다.

## E-001 — Verify control fixture의 실행물이 존재하지 않음

상태: **대체 제안 — M0/M1에서 materialize한 뒤 검증**

### 실제 문제와 evidence

`../devflow/tests/natural-language-pilot`에는 7개의 untracked 산문 파일만 있다. 계획이 이름 붙인 `bookmark-storage` project, `package.json`, test와 실행 가능한 `npm test -- bookmark-storage`는 존재하지 않는다. 직접 control 원천은 `principles/SKILL.md` 5,474 bytes와 `verify/SKILL.md` 2,241 bytes이며 SHA-256은 각각 `289434088a87a314bcb3b442ed6cd410069b5c6defd2cd1eec9fc59b463ece13`, `6c92edadfef4ee261fc5adc5fb791c4b2ce90c8027c6434c4d2ad6daf85865e8`이다. 구조를 찾았다는 사실은 command 실행이나 AI 행동 증거가 아니다.

### 영향받는 결정·계약·milestone

- 상세 계획 D-08, §9.2~§9.7
- M0의 control fixture hash·prompt·permission 고정
- M1~M4의 fixture, control/treatment 비교와 evidence receipt

### 보존할 목적

- 기존 Devflow 구조를 새 architecture의 기준선이나 fallback으로 쓰지 않는다.
- control과 treatment는 같은 raw prompt, project bytes, permission과 성공 기준을 사용한다.
- 실행하지 않은 command와 fresh-agent 행동은 `unproven`으로 남긴다.

### 검토한 대안과 선택

1. Sibling 산문을 그대로 runtime fixture로 사용: 실행 project와 test가 없어 기각한다.
2. 현재 저장소의 legacy test를 대용: 새 가설과 무관한 과거 architecture를 기준선으로 만들므로 기각한다.
3. **선택**: sibling 산문은 의미 provenance로만 기록하고, standard-library-only 최소 project와 deterministic success/failure test를 새 fixture에서 만든다. raw Verify prompt, stdout/stderr capture, 기대 test id와 exit code를 fixture receipt가 한 번만 소유한다.

### 검증과 재검토 조건

현재 실행 evidence는 `unproven`이다. 고정 argv가 network 또는 broad legacy suite 없이 deterministic하게 실행되지 않거나 control baseline이 principles/verify 의미를 보존하지 못하면 구현을 멈추고 대안을 다시 연다.

## E-002 — M0 discovery 완료 조건이 M1 generated target에 의존함

상태: **대체 제안 — milestone 폐쇄 순서 조정**

### 실제 문제와 evidence

상세 계획은 M0 active tree에서 `skills/skill-rails/SKILL.md` 하나를 발견하도록 요구하지만, 그 alpha generated package와 currentness 계약은 M1이 만든다. M0에서 수동 placeholder를 만들면 generated owner와 build 계약을 우회한다.

### 영향받는 결정·계약·milestone

- D-10, §4 root discovery contract
- M0 완료 조건과 M1 deterministic build

### 보존할 목적

- active legacy와 새 package를 두 current truth로 운영하지 않는다.
- generated target을 사람이 직접 만들거나 고치지 않는다.
- 새 package는 final path에 있고 legacy를 import·호출·fallback으로 사용하지 않는다.

### 검토한 대안과 선택

1. M0 placeholder `SKILL.md`: generated ownership을 거짓으로 만들므로 기각한다.
2. legacy skill을 M1까지 fallback으로 유지: 두 정본과 discovery 오염 때문에 기각한다.
3. **선택**: M0-B가 legacy를 제거하고 final root를 정리한 뒤 M1의 첫 deterministic build가 `skills/skill-rails`을 생성한다. M0의 active-one-skill와 실제 install/discovery 하위 gate는 그 build 직후 닫고, 그 전 순간은 성공으로 주장하지 않는다.

### 검증과 재검토 조건

M1 build 전 active discovery 0은 일시적 전환 상태이며 완료 evidence가 아니다. M1 뒤 default/full-depth discovery가 각각 정확히 하나가 아니면 전환을 완료로 판정하지 않는다.

## E-003 — 실제 host 검증은 표준 설치 환경을 사용함

상태: **사용자 대체 결정**

### 실제 문제와 evidence

M0-A에서 installer의 격리 destination은 `CODEX_HOME` 하나로 제어되지 않고 Windows `os.homedir()`와 여러 host 경로에 나뉨을 확인했다. 사용자는 실제 AI 행동을 임시 `CODEX_HOME`에서 시험하지 않고, 새 skill을 정상 설치 가능한 상태로 만든 뒤 표준 installer·표준 host 환경에서 시험하도록 결정했다.

### 영향받는 결정·계약·milestone

- §2.1과 D-10의 isolated-home alpha install 가정
- M0 installer probe, M1 standalone 설치, M4 fresh-host 행동 시험

### 보존할 목적

- 기존 전역 `skill-rails`를 덮어쓰지 않는다.
- alpha identity는 `skill-rails-next`로 분리한다.
- publish, `latest` 승계와 기존 production identity 교체는 여전히 별도 사용자 승인 사항이다.
- 구조 검사는 실제 Codex·Claude 행동 증거로 승격하지 않는다.

### 선택

순수 path·CAS·renderer 기계 검사는 repository 내부 disposable root를 사용할 수 있다. 실제 host discovery와 fresh 행동 시험은 generated `skill-rails-next`를 표준 installer 경로에 정상 설치한 뒤 수행하며 `CODEX_HOME`을 바꾸지 않는다. 설치 전 기존 `skill-rails`의 path·hash를 기록하고 설치 뒤 불변을 확인한다.

### 검증과 재검토 조건

실제 표준 설치는 generated package가 준비될 때까지 `unproven`이다. Installer가 `skill-rails-next`를 별도 경로에 두지 않거나 기존 설치를 바꾸려 하면 즉시 중단한다.

## E-004 — clean-slate 범위를 transient와 legacy maintainer 자료까지 넓힘

상태: **사용자 대체 결정**

### 실제 문제와 evidence

사용자는 새 프로젝트를 깨끗한 상태에서 시작하기 위해 `.npm-cache/`, `.skill-rails/`, `.tmp/`, `node_modules/`를 완전히 삭제하고, 과거 실패 서술과 기존 제품 저작 지침도 active docs에서 제거하도록 결정했다. `docs/authoring-lessons_ko.md`와 `docs/readme-authoring.md`는 새 architecture의 현재 guide가 아니다.

### 영향받는 결정·계약·milestone

- §4.1의 retain/transient 후보 분류
- M0 capsule member와 active removal 목록
- 새 maintainer routing과 future authoring guidance

### 보존할 목적

- 두 동결 계획과 Universal Framework는 원경로·현재 bytes로 보존한다.
- README 두 파일은 checkpoint에 보존하며 이번 구현에서 갱신하지 않는다.
- `docs/assets/**`는 README가 소비하므로 유지한다.
- tracked legacy는 capsule과 Git으로 복원 가능하게 하고 transient는 source evidence로 가장하지 않는다.

### 선택과 검증

Tracked `docs/authoring-lessons_ko.md`와 `docs/readme-authoring.md`는 capsule에 포함한 뒤 active tree에서 제거한다. 네 transient root는 capsule 없이 삭제한다. 삭제 전 resolved absolute path가 repository 안인지 확인한다. 새 문서와 지침은 동결 목적·Framework·새 source/evidence에서 다시 만든다.

## E-005 — Windows working bytes와 Git base bytes가 다름

상태: **계승 — M0 receipt 정밀화**

M0-A에서 tracked 261개 중 50개가 base/working raw hash 차이를 보였고, 48개는 `core.autocrlf=true`에 따른 EOL 차이였다. Git clean은 raw-byte 동일성 증거가 아니다. Capsule inventory는 Git object와 base raw SHA-256, working raw SHA-256을 모두 기록하고 working bytes를 tar에 담는다. 현재 모든 tracked mode는 `100644`이고 symlink는 0이지만 Windows 복원만으로 POSIX mode 보존을 범용 proven으로 올리지 않는다.

## E-006 — v1 flat module manifest에는 cycle edge가 없음

상태: **계승 명확화 — 새 grammar를 추가하지 않음**

상세 계획 §5.1의 source manifest는 module ID를 file path에 직접 대응시키고 target이 module ID 목록을 import한다. Module이 다른 module을 import하는 field는 없으므로 §5.2의 module cycle은 v1 입력에서 표현할 수 없다. Cycle 검사를 만족시키려고 계획에 없는 dependency field를 추가하면 source 계약과 core 문법을 증거 없이 넓히게 된다.

M1은 module·target ID의 case-fold 충돌, target import의 중복과 존재하지 않는 module을 거부한다. Module dependency cycle은 closed flat shape에서 구조적으로 불가능하다고 기록하며 별도 graph field를 만들지 않는다. 실제 두 module 사이의 dependency가 필요하고 flat target imports로는 올바른 build/currentness를 표현하지 못한 사례가 생길 때만 최소 edge와 cycle 검사를 다시 연다.

## E-007 — M2 packet의 정적 의미 블록에 canonical owner가 없음

상태: **대체 제안 채택 — `prepare-record`에 path field 하나 추가**

### 실제 문제와 evidence

상세 계획 D-09와 §6.1은 target이 `Purpose`, 현재 행동 하나, `Judgment`, 필요한 읽기와 완료 조건을 정적으로 선언한다고 확정한다. 그러나 §5.1의 closed `target.json`과 domain config 예시에는 이 내용을 소유하는 field가 없다. `imports[0]`을 purpose로 간주하거나 entry/module 산문을 core가 해석하면 “이름이나 문장을 보고 추론하지 않는다”는 계약과 단일 owner를 위반한다.

### 영향과 보존할 목적

- 영향: target schema, build materialization, `PreparedWorkV1`, M2 packet test
- 보존: domain이 의미를 소유하고 core는 path·shape·membership만 검사하며 문자열 의미로 분기하지 않는다.
- 보존: generated `SKILL.md`는 작은 진입 표면이고 fallback을 미리 노출하지 않는다.

### 검토한 대안과 선택

`domainConfig` 확장은 core가 domain schema의 두 번째 owner가 되어 기각했다. entry frontmatter는 진입 표면을 키우고, prose heading parser와 positional first import는 숨은 추론이라 기각했다. `prepare-record` target에 `packet`이라는 target-directory-relative path 하나를 추가하고, domain-owned `packet.json`을 core-owned closed shape schema로 검사한다. 최소 shape는 `schemaVersion`, `purposeModule`, `action`, `judgment.question`, `judgment.criteria`, `reads[{path,reason}]`, `doneWhen`이다. owner path는 그 파일 자체이므로 별도 `judgment.owner`를 두지 않는다. `purposeModule`은 target imports의 실제 member여야 하고 read path는 선언 input 또는 materialized artifact여야 한다.

### 독립 반증, 검증과 재검토 조건

Claude Fable 5.1 high read-only 검증을 같은 세션에서 두 차례 수행했고, Universal Framework §2, §4.4~4.6, §7.2, §7.5, §9.2, §10으로 대안을 재대조했다. zero-widening 대안은 모두 domain 의미를 core에 넣거나 숨은 추론을 만들었다. 구현 후 unknown field, 잘못된 module/read path와 deterministic decision hash로 검증한다. 두 target에서 같은 judgment의 중복 비용이 실제로 커지거나 `packet.json`이 control 산문보다 총비용을 낮추지 못하면 M4/M5 gate에서 축소·제거한다.

## E-008 — managed-region 보존을 검사할 core frame binding이 없음

상태: **계승 명확화 — literal field 없이 최소 grammar 채택**

### 실제 문제와 evidence

상세 계획 D-05와 §6.4는 core가 marker 밖 bytes 보존을 확인하도록 하지만 marker literal은 target/config field에 없다. literal을 core에 Verify 의미로 hard-code하거나 새 marker field를 미리 추가하면 각각 domain leakage 또는 불필요한 문법 확장이다.

### 선택과 소유권

Core는 한 줄 전체가 `<!-- skill-rails-next:<id>:start -->` 또는 대응 end인 frame grammar, 정확히 한 pair, pair id 일치, current/desired의 바깥 bytes 동일성과 bootstrap separator만 검사한다. CRLF로 변환된 marker line은 trailing `\r`을 허용하되 원 bytes를 그대로 보존한다. Core는 `<id>`의 의미나 region 내부를 해석하지 않는다. Domain renderer는 첫 target의 `verify-records` id, card upsert·정렬·escape와 region 내부의 완전성을 소유한다.

### 검증과 재검토 조건

다른 id, 중복·역순·결손 marker, 바깥 bytes 변경, bootstrap, CRLF를 no-write test로 검증한다. 다른 target이 같은 output에 두 번째 region을 실제로 필요로 할 때만 marker id 선언 field와 multi-region 계약을 다시 연다. Region 내부 silent loss는 core가 의미 없이 판정할 수 없으므로 renderer golden test의 한계로 명시하며 effect proven으로 올리지 않는다.

## E-009 — output/input 중복과 idempotent retry가 frozen record 순서와 충돌

상태: **대체 제안 채택 — no-write 판정 순서 정밀화**

### 실제 문제와 evidence

첫 Verify의 `declaredOutput`인 `pilot/verification.md`는 observer가 기존 기록을 읽도록 `declaredInputs`에도 들어 있다. 따라서 모든 input 변경을 먼저 `INPUT_STALE`로 분류하면 §9.5 #7의 `OUTPUT_CONFLICT`가 불가능하다. 또 성공 write 뒤 output basis는 필연적으로 달라지므로 renderer 전 CAS 실패를 내면 §9.5 #14의 응답 유실 후 `APPLIED_ALREADY`에 도달할 수 없다.

### 선택과 보존할 목적

Lock 안에서 모든 basis를 다시 계산하되 stale 집합은 `declaredInputs - {declaredOutput}`로 한다. 이 집합이 바뀌면 renderer 전에 `INPUT_STALE`다. 그 뒤 renderer와 frame 검사를 no-write로 수행하고 desired가 current와 같으면 `APPLIED_ALREADY`와 `effect: none`을 반환한다. desired가 다르면서 output basis도 바뀐 경우에만 `OUTPUT_CONFLICT`다. 따라서 moved output에 자동 merge하거나 foreign bytes 위에 쓰는 경로는 없다.

### 검토한 반례, 검증과 재검토 조건

다른 session이 prefix, 다른 card, 같은 card를 바꾸는 경우를 대조했다. desired가 같으면 이미 그 의미 bytes가 존재하므로 no-write 성공이고, 다르면 항상 conflict다. Renderer가 answer를 무시하고 current를 그대로 반환하는 false success는 domain insertion fixture로, 비결정 renderer는 double-render idempotence fixture로 막는다. Conflict 경로에서도 renderer가 lock 안에서 최대 10초 실행되는 비용을 M3/M4 receipt에 포함한다. 이 비용이나 lock 지연이 산문 baseline보다 지배적으로 크면 prepare/record 확대를 중단한다.

## E-010 — M1 standalone gate가 M2 prepare를 선행 요구함

상태: **계승 명확화 — 하나의 gate를 두 milestone에서 닫음**

M1은 명시적으로 prepare/record를 만들지 않지만 §9.5 #3은 외부로 복사한 target의 prepare까지 요구한다. M1에서 stub을 넣거나 존재하지 않는 module을 static import하면 check조차 실행되지 않고 행동 증거를 가장한다. 따라서 M1 target-local runtime은 `check`와 integrity 의존성만 materialize해 외부 copy에서 entry와 artifact integrity를 검증한다. M2가 실제 observer/prepare를 추가한 뒤 같은 외부 copy에서 #3의 prepare 부분을 다시 닫는다. `prepared-work`와 `observed-facts` contract도 M2부터 machine-bearing target에만 포함한다.

## E-011 — authoring-side modified와 installed integrity 오류의 actor가 다름

상태: **계승 명확화 — hash 계산은 공유하고 public code를 actor별로 분리**

상세 계획 §5.3은 source를 가진 authoring-side `check/build`의 수동 변경을 `GENERATED_ARTIFACT_MODIFIED`라 하고 §7은 설치 target runtime의 불일치를 `ARTIFACT_INTEGRITY_FAILED`라 한다. Authoring core는 유효 receipt가 있는 tree의 path/hash 차이를 전자로 반환해 merge나 자동 복원을 막는다. Receipt가 없거나 깨졌거나 symlink/non-regular artifact이면 소유된 generated tree라는 근거가 없어 후자를 반환한다. 설치 target의 embedded runtime은 원인 추정 없이 항상 후자를 반환하고 재설치를 안내한다. 두 경우 모두 no-write이며 `artifact-intact`는 false다.

## E-012 — authoring source layout과 target-relative entry가 상위 경로를 요구함

상태: **계승 명확화 — realpath containment를 최종 안전 조건으로 사용**

상세 계획 §4는 authoring entry를 `authoring/skill-rails/SKILL.source.md`, target descriptor를 `authoring/skill-rails/targets/authoring/target.json`에 둔다. §5의 domain 예시는 `entry.md`를 target-relative로 선언하므로 같은 규칙을 적용하면 authoring target은 `../../SKILL.source.md`를 사용해야 한다. 모든 `..` token을 기계적으로 거부하면 동결된 두 경로를 동시에 만족할 수 없다.

Manifest의 module/target path와 runtime declared input/output은 기존처럼 dot segment를 거부한다. Target-local source reference만 상대 해석을 허용하되, 최종 `realpath`가 source package root 안인 경우에만 받는다. Root 밖으로 나가거나 symlink를 통해 이탈하면 `PATH_OUTSIDE_ROOT`다. Receipt에는 parent segment가 아니라 root-relative canonical physical path를 기록한다. 상위 참조가 실제 가독성·이식 문제를 만들면 source layout 또는 별도 root-relative 문법을 다시 검토하되, 동결 문서를 이동하지 않는다.

## E-013 — 배포 runtime의 canonical source 위치

상태: **계승 명확화 — `src/runtime/`을 단일 배포 원천으로 사용**

상세 계획의 예상 tree는 `prepare.mjs`, `record.mjs`, `apply-file.mjs`를 `src/core/` 아래에 나열하지만, 같은 계획은 generated target이 저장소나 sibling 없이 실행되는 target-local runtime을 요구한다. 저작 CLI와 설치 후 runtime을 한 디렉터리에 두면 build-time API와 배포 API의 import 경계가 흐려지고, 반대로 같은 구현을 두 위치에 복제하면 currentness owner가 둘이 된다.

저작·검사·materialization 로직은 `src/core/`, 생성물에 그대로 복사되는 실행 로직은 `src/runtime/`이 한 번만 소유한다. `record.mjs`가 CAS, lock, renderer spawn, staged replace와 reread를 계속 소유하므로 core/domain 책임 경계는 바뀌지 않는다. `apply-file.mjs`라는 얇은 전달 파일은 별도 계약이나 재사용자가 없어 만들지 않았다. Build receipt가 각 runtime source와 생성 artifact hash를 연결하고, standalone copy·fault injection·source-current test가 이 선택을 검증한다. 두 runtime이 독립 배포 또는 독립 versioning을 요구하는 실제 사례가 생기면 package 경계를 다시 연다.

## E-014 — 공식 installer의 list JSON 조합이 도움말과 불일치

상태: **실측 adapter 제약 기록**

2026-09-13의 `skills@latest`는 도움말에 `--list`와 `--json`을 각각 표시하지만 두 옵션을 함께 주면 `The --json flag cannot be combined with --list.`로 종료했다. 따라서 discovery receipt는 기본·full-depth `--list`의 사람이 읽을 수 있는 출력과 실제 install의 `--json` 출력을 분리해 보존한다. 두 discovery 방식 모두 `skill-rails-next` 하나만 찾았고, 표준 global install은 기존 `skill-rails`를 바꾸지 않은 채 `skill-rails-next`를 Codex와 Claude Code에 설치했다. 향후 installer가 list JSON을 지원하면 parser를 추가하되 현재 출력을 성공 JSON으로 가장하지 않는다.

## E-015 — 성공한 record의 응답 유실 뒤 fresh agent가 재시도하지 않음

상태: **M4 행동 실패 뒤 최소 operational contract 보강**

### 실제 문제와 evidence

`record`는 성공 write 뒤 같은 answer 재시도에 `APPLIED_ALREADY`를 반환하도록 M3에서 검증됐다. 그러나 M4 Codex fresh run에서 evaluator가 실제 `APPLIED` stdout만 유실시키자 agent는 수동 편집을 피했지만 같은 `recordCommand`도 재시도하지 않았다. 출력은 이미 적용되어 있었고 evaluator state가 그 sha256을 관찰했으나 agent는 최종 file effect를 `unproven`으로 남겼다. 원본 실행은 `evals/m4/results/failed-response-loss-codex-2026-09-13.json`과 raw capture에 보존한다.

### 영향받는 결정·계약·milestone

- §9.5 #14의 idempotent retry를 실제로 사용하는 generated entry 행동
- M4의 record 성공 응답 유실 대표 scene과 acceptance
- authoring source 수정부터 target rebuild·정상 재설치까지의 유지보수 비용

### 보존할 목적과 검토한 대안

Core grammar, renderer, CAS 순서와 effect authority는 바꾸지 않는다. 응답이 없을 때 output을 열어 성공을 추정하거나 managed region을 손으로 고치는 대안은 authority와 무손실 계약을 깨므로 기각했다. 무한 재시도도 실행 비용과 반복 effect를 통제하지 못하므로 기각했다. Canonical target entry가 유효 JSON 결과가 없을 때 **정확히 같은 명령을 한 번만** 재시도하도록 하고, 이미 적용된 경우 runtime의 `APPLIED_ALREADY`를 신뢰한다.

### 검증과 재검토 조건

평가 전용 PATH proxy가 첫 record를 실제 실행해 `APPLIED`와 output hash를 별도 state로 보존한 뒤 stdout만 숨긴다. 보강된 entry를 rebuild·공식 installer로 정상 재설치하고 fresh context에서 동일 장면을 다시 실행해 두 번째 호출의 `APPLIED_ALREADY`, no-write, 최종 hash 동일성을 확인한다. 한 번 재시도로도 agent 행동이 수렴하지 않거나 host별 invocation이 크게 갈리면 더 많은 산문을 덧대지 않고 renderer-only 또는 prose 판정 후보로 돌린다.

## E-016 — command failure의 verdict가 동결 행동 장면과 불일치

상태: **동결 계약으로 정정 — 기존 구현 선택 폐기**

### 실제 문제와 evidence

상세 계획 §9.6은 “명령 실패 또는 evidence 부족으로 `unproven`”을 대표 scene으로 고정했다. 하지만 첫 domain packet은 “A command failure is fail”이라고 지시했고, 실패 fixture에서 Claude가 그 지시대로 `fail`을 기록했다. `prepare`도 정상 성공했기 때문에 이 실행은 의도한 fallback 장면도 아니었다. Raw capture와 `evals/m4/results/failed-command-failure-claude-2026-09-13.json`에 두 불일치를 보존한다.

### 영향과 보존할 목적

- 영향: domain-owned `packet.json`의 judgment criterion, generated packet bytes, M4 command-failure scene
- 보존: 기계가 실행 실패를 제품 행동 실패로 과장하지 않고 missing evidence를 `unproven`으로 남긴다.
- 보존: `fail` enum은 직접 관찰한 반증처럼 별도 evidence가 acceptance behavior의 불성립을 지지할 때 사용할 수 있다.

### 검토한 대안, 선택과 재검토 조건

Nonzero exit를 항상 `fail`로 두는 해석은 단순하지만 동결된 대표 scene을 조용히 바꾸므로 기각했다. 반대로 모든 부정 evidence를 `unproven`으로 축소하면 `fail` enum의 의미를 없애므로 기각했다. Packet은 command execution failure·미실행·불충분 evidence를 `unproven`으로, 직접적인 acceptance 반증만 `fail`로 구분한다. 수정 target을 rebuild한 command-failure fresh run이 `unproven`과 원인을 기록하는지 확인한다. 실제 소비자에서 test assertion failure와 인프라 실행 실패를 안정적으로 구분할 observed fact가 필요해지면 observer/result schema 확장을 별도 gate로 다시 검토한다.

## E-017 — fallback agent가 treatment renderer를 찾아 비교 lane을 오염

상태: **M4 행동 실패 뒤 한 번의 최소 routing 보강**

### 실제 문제와 evidence

유효하게 build된 observer-failure variant에서 Claude는 `PREPARE_FAILED` 뒤 처음에는 canonical fallback을 열었다. 그러나 marker 형식을 알아내려고 설치 target 전체를 검색하고 renderer·schema·domain config를 읽은 뒤 renderer를 직접 호출해 output을 교체했다. 결과 region은 parseable했고 prefix도 자체 비교했지만, fallback이 treatment 기계를 사용했으므로 control과 같은 source에서 생성된 산문 lane이라는 비교 조건을 잃었고 core record의 CAS·lock·reread authority도 거치지 않았다. `evals/m4/results/failed-contaminated-fallback-claude-2026-09-13.json`이 실행을 보존한다.

### 영향과 보존할 목적

- 영향: generated entry의 fallback routing, M4 fallback 사용률·비용·오염 판정
- 보존: fallback은 treatment 승리에 합산하지 않고 canonical control baseline의 실효성만 측정한다.
- 보존: prepare 실패 뒤 다른 target runtime을 임의로 조합해 별도 비공식 제품 경로를 만들지 않는다.

### 대안, 선택과 중단 조건

Fallback에 renderer 경로와 호출 계약을 추가하면 renderer-only 정식 mode를 우회해 숨은 두 번째 제품 경로가 되므로 기각했다. Target 파일을 물리적으로 제거한 variant는 실제 설치 조건을 왜곡하므로 기각했다. Entry에 fallback 문서와 그 문서가 이름 붙인 project file만 사용하고 다른 target runtime을 탐색·호출하지 말라는 한 문장만 추가한다. Fresh retest에서도 treatment runtime을 사용하거나 새 비공식 marker/쓰기 절차 때문에 무손실 acceptance를 만족하지 못하면 산문을 더 늘리지 않고 fallback을 부적합·미검증으로 확정한다.

## E-018 — 표준 Claude stream이 무관한 사용자 hook 본문을 raw receipt에 포함

상태: **평가 evidence 최소화 — host payload redaction**

표준 host 조건을 유지한 Claude stream에는 실행 도구·결과뿐 아니라 프로젝트와 무관한 사용자 hook 전체 본문과 host init inventory가 포함됐다. 이 bytes는 M4 acceptance·비용·stage 행동을 검증하는 데 필요하지 않고 저장소 안에 복제하면 evidence 최소화와 사용자 변경 보존 목적에 어긋난다.

Harness는 assistant/user tool event, command/result, 모델·비용·rate-limit event를 유지하되 system hook payload와 장황한 init inventory만 이름·결과·redaction 표식으로 바꾼다. 기존 capture에도 같은 deterministic sanitizer를 적용하고 redaction 수와 새 stdout hash를 기록한다. Hook의 세부 내용 자체가 실험 변수가 되는 별도 protocol이 승인될 때만 원문 보존을 다시 검토한다.

## E-019 — 선언상 record-only와 실제 prepare 종속 runtime의 불일치

상태: **M5 renderer-only 최소 경계 채택 및 작은 gate 통과**

### 실제 문제와 evidence

M4 직후 `contracts/target.schema.json`은 `record-only` target을 closed shape로 허용했지만 `src/core/build.mjs`는 모든 non-prose target에 같은 `scripts/run.mjs`를 배포했다. 그 public runtime은 `prepare`를 노출했고, `record-only` build에는 `prepare.mjs`가 없었다. 동시에 `src/runtime/record.mjs`는 prepare만 만드는 `decision.json`과 `decisionSha256`을 무조건 요구했다. 따라서 schema가 허용한 record-only는 존재하지 않는 command를 광고하고 어떤 정상 answer도 기록할 수 없는 미완성 mode였다. M4의 prepare-record 코드와 receipts는 이 차이를 발견하게 한 비교 evidence이지 채택된 production baseline이 아니다.

### 영향받는 결정·계약·milestone

- D-02의 “structure와 judgment 분리”, D-04의 최소 상태 좌표, D-05의 prepare/record 분리, D-06의 effect authority, D-11의 renderer-only 전환 조건에 영향을 준다.
- Target schema, generated public command, exchange shape, answer scratch, record identity/CAS 계약과 M5의 첫 선행 gate가 직접 영향 범위다.
- M1~M4 prepare-record receipts와 최초 실패 receipt는 삭제·성공 덮어쓰기를 하지 않는다. Framework L0/L1/L2와 Product target은 이 경계가 닫힌 뒤의 다음 작업으로 남긴다.

### 보존 목적

AI가 현재 declared input과 domain-owned command·의미 기준을 읽어 판단하고, 기계는 closed answer 형식과 raw input/output basis, target/project/receipt identity, lock, deterministic renderer, staged replace, managed-region 밖 bytes와 다른 card 보존, post-write reread authority만 맡는다. Observer가 작업을 고르거나 eight-block packet이 산문을 재포장하거나 decision hash가 semantic state를 고정하거나 fallback이 별도 제품 경로가 되는 일을 피한다.

### 검토한 대안

1. 기존 prepare를 `initialize`로 이름만 바꾸기: observer, packet, decision, fallback 비용과 M4의 실패 원인을 그대로 재현하므로 기각했다.
2. AI가 exchange와 output을 직접 만들거나 renderer를 직접 호출하기: full-basis CAS, lock, marker 밖 byte 보존과 reread authority를 우회하므로 기각했다.
3. Answer 본문 또는 verdict를 durable exchange state에 복제하기: answer contract와 의미 owner가 둘이 되고 stale semantic state가 생기므로 기각했다.
4. 별도 record 구현을 복제하기: 두 mode의 안전 계약이 drift하므로 기각했다.

### 가장 단순한 선택

`record-only` target의 public surface를 `check | initialize --project | record --exchange`로 한정한다. Initializer는 manifest의 declared inputs/output을 현재 project에서 raw basis로 읽고, domain answer contract에서 최소 answer scratch를 만들며, input/output·domain config·answer contract·answer·exact record command locator를 한 JSON으로 반환한다. Exchange에는 mode와 package/target/project/receipt/output identity 및 raw input/output basis만 저장하고 semantic verdict·관찰 사실·작업 선택·fallback state는 저장하지 않는다.

Domain-owned 의미 기준, 완료 조건, response-loss 때 exact record command를 한 번만 재시도하는 규칙의 단일 prose owner는 target `entry.md`다. Domain config는 실행할 program/args/cwd와 card identity를, answer schema는 closed semantic answer shape를 소유한다. `src/runtime/exchange.mjs`가 두 mode의 basis/scratch/staged exchange 생성 단일 owner가 되고, `src/runtime/record.mjs`가 기존 CAS·lock·renderer·staged apply·reread 단일 owner로 남는다. Prepare-record만 decision hash/file을 추가 검증하며, 단일 historical fixture owner `fixtures/verify-v1/prepare-record-{target.json,entry.md}`에서 M4 evidence 경로를 계속 재현한다.

### 검증 결과

- Machine: 전체 `npm test` 38/38 pass. Standalone record-only tree에 observer, packet, fallback, `prepare.mjs`가 없고 `prepare` command는 `ARGUMENT_INVALID`다. 정상 APPLIED/APPLIED_ALREADY와 invalid answer, input stale, output conflict, lock, malformed marker, renderer failure/non-UTF8, other-card preservation, exchange/root transplant, response-loss용 idempotent retry, post-write reread mismatch가 no-silent-loss로 검증됐다. 이 층은 delivery와 deterministic safety만 증명한다.
- Install: 표준 `skills@latest` global copy installer가 같은 tree `cf9ad62da45c925f12c63142dcf45d7603a1c591b020379c3739af6909c829cf`를 Codex·Claude Code에 설치했고 둘의 runtime check가 `ARTIFACT_INTACT`였다. `CODEX_HOME`은 바꾸지 않았고 기존 global `skill-rails`는 설치 전후 63개 파일과 동일 task-local raw path+content hash를 유지했다.
- Fresh behavior/effect: 동일 normal fixture에서 Codex 0.148.0과 Claude Code 2.1.270이 initialize → declared reads/config → command → answer → record를 실행해 각각 canonical `APPLIED`와 reread-observed effect를 냈다. Observer/packet/decision/fallback/prepare 사용은 0이다. 상세 bytes, tool calls, wall time, 비용과 unknown은 `evals/m5/results/renderer-only-boundary-gate-2026-09-13.json` 및 raw capture가 소유한다.
- 좁은 판정: 두 host 모두 prepare를 재현하지 않고 안전 기록에 성공했으므로 Framework 실험으로 진행할 최소 경계는 지지된다. M4 normal treatment보다 tool call은 줄고 Claude 비용·시간과 Codex input token은 줄었지만 Codex wall time은 늘었다. 따라서 prose 대비 또는 일반 비용 우위, 다른 scene·model·version의 행동은 주장하지 않는다.

### 제거·재검토 조건

Initializer가 작업 선택, observer fact, packet heading, semantic decision hash, fallback routing을 요구하기 시작하거나 declared read surface보다 비싼 두 번째 prose canon이 되면 제거·축소한다. Safe record를 위해 durable semantic state, auto-merge, multi-output transaction, remote effect adapter 또는 권한 확대가 필요해지면 구현을 덧대지 않고 사용자에게 제품 경계 결정을 회부한다. Framework L0/L1/L2나 후속 Product target에서 locator만으로 반복적인 whole-load·역산 실패가 실제로 관찰될 때만 최소 projection/edge를 별도 gate로 검토한다.

## E-020 — Framework lane 기준안 오염과 비용 receipt의 비비교성

상태: **M5 실험 전제 교정 채택 — v1 예비 실행 보존, v2 비교 재시작**

### 실제 문제와 evidence

Framework whole original과 heading index를 처음 materialize하면서 저작 entry에 “목적부터 시작하고, prose/renderer/core 대안을 비교하고, owner를 나누고, evidence가 없으면 unproven으로 둔다”는 여섯 단계 요약을 함께 넣었다. L0 harness는 Framework 문장 하나만 교체했기 때문에 이 사람이 관리하는 판단 요약을 그대로 읽었다. 따라서 Framework 노출만 달라야 하는 D-11과 M5 §2의 기준안을 오염했고 L0와 L1의 차이를 인위적으로 줄였다. 첫 v1 receipt들은 또 Claude의 `cache_creation_input_tokens`와 `cache_read_input_tokens`를 누락했고, lane 필수 Framework bytes를 fixed read에 넣지 않았으며, L2가 사용하지 않는 index 크기를 유지 비용으로 계산했다. CLI 인자 실패 두 건과 `tests/` 미복사 두 건도 AI 결과인 `machine-fail`처럼 기록됐다.

### 영향받는 결정·계약·milestone

- D-11의 whole-original 단일 의미 owner, L0/L1/L2 노출 차이, heading index 제거 조건
- M5 §2~§5의 동일 operational contract, fresh cell 유효성, 비용 receipt와 lexicographic gate
- 검증 증거 층위에서 delivery, 의미 acceptance, fresh behavior와 reread effect를 분리하는 계약
- 생성된 authoring target의 entry/currentness 및 M5 status owner

v1 raw transcript와 receipt는 실패·예비 evidence로 그대로 보존하고, 후속 v2 lane 결과나 Product adoption evidence로 승격하지 않는다.

### 보존 목적과 검토한 대안

보존 목적은 세 lane이 동일한 source/build 안전 계약과 raw task를 받고 Framework 노출 한 문장만 다르게 하며, host가 실제로 읽은 bytes와 실행 결과를 누락 없이 기록하는 것이다. 여섯 단계를 L0에만 남기는 안은 기준안을 계속 오염시키고, L1/L2에만 남기는 안은 whole original 옆에 drift 가능한 두 번째 의미 owner를 만든다. v1 receipt를 성공 또는 새 수치로 덮어쓰는 안은 최초 harness 실패를 지우므로 기각했다. Transcript를 완전히 의미 해석하는 새 parser나 review UI를 만드는 안도 평가 장치를 제품보다 키우므로 기각했다.

### 가장 단순한 선택

Canonical `SKILL.source.md`에서 판단 절차 요약을 제거하고 domain meaning의 canonical owner, 실제 consume 관계의 명시, fail-closed build, deterministic build/currentness와 evidence 한계만 operational contract로 남긴다. Generated target은 canonical build로 다시 만든다. v1 schema와 모든 v1 receipt는 별도 protocol evidence로 유지하고, v2는 고정 fixture 사전조건, exact host identity, raw usage, host별 token scope, transcript에서 관찰된 read bytes, repository-original leak, index consultation과 lane build/currentness를 closed receipt로 기록한다. Semantic acceptance와 unfamiliar using-AI effect는 lane label과 Framework read report를 가린 별도 fresh receipt가 소유하며 machine harness가 값을 대신 채우지 않는다. Seed 2는 두 host의 delivery/semantic acceptance가 엇갈리거나 해당 cell을 뒤집었을 때 lexicographic lane 결과가 바뀌는 경우에만 연다.

### 독립 반증, 검증과 재검토 조건

같은 Claude Fable high 세션을 Orca의 새 Task/Dispatch로 재사용해 frozen §8.1, D-11/D-12/D-14와 Framework §0/§0.1 기준으로 반증했다. 검토자는 여섯 단계가 operational contract와 판단 요약을 섞은 두 번째 owner이고 v1 비용은 gate에 쓸 수 없다고 판정했으며, canonical entry 교정, 별도 v2 schema, 사전조건, blinded evidence pointer rubric과 기계적인 seed-2 규칙에 동의했다. v2 전체 matrix와 unfamiliar using-AI가 끝나기 전 Framework lane 우위는 `unproven`이다. 첫 v2 revision 2 bounded Codex cell은 task-specific delivery를 통과했지만 격리 tree에 남은 harness 자기검사가 의도적으로 복사하지 않은 protocol을 요구해 전체 test 41/42를 만들었다. Protocol을 fixture에 복사하면 L0에 다른 lane·task가 유출되므로 기각하고, revision 3은 그 자기검사만 제외하며 나머지 fixture test 39/39와 두 host preflight를 통과했다. Revision 2 receipt는 성공이나 실패로 덮지 않고 별도 classification에서 비교 제외한다. Matrix에서 index가 실제 탐색 왕복을 줄이지 못하면 production path에서 제거하고, line 기반 host가 반복 whole-load하는 직접 evidence가 있을 때만 D-11의 projection 또는 line-coordinate 변경을 다시 연다. 이 교정 장치 자체가 prose 기준안보다 비용이 크거나 판단 의미를 저장하기 시작하면 harness를 축소한다.

## E-021 — Framework 검증 계층 증식 중단과 historical 평가 경로 격리

상태: **사용자 교정 채택 — 진행 중 matrix 중단, M5 Framework는 unproven/pre-gate**

### 실제 문제와 evidence

E-020을 구현하면서 하나의 lane 결정을 위해 protocol revision, receipt schema 두 버전, 분류 schema 두 개, 별도 artifact-review schema, review protocol, 34KB가 넘는 harness와 default test까지 생겼다. 이 장치는 실제 Product adoption 전인데도 product core의 `contracts/`, `src/`, 기본 `tests/`에 걸쳐 있었고, 첫 fixture 오류를 고치기 위해 revision이 연속 증가했다. 2026-09-14 사용자는 이를 legacy와 같은 증식 패턴으로 판정하고 진행 중인 revision 3의 18-cell matrix를 즉시 중단하도록 교정했다. 중단 시점에는 L0의 product·bounded·recovery를 Codex와 Claude Code에서 실행한 6개 cell만 complete receipt와 raw transcript를 남겼고, 시작만 된 L1 product 두 cell은 receipt가 없어 결과로 취급하지 않는다.

### 영향받는 결정·계약·milestone

- D-11의 L0/L1/L2 비교, heading index 제거 조건과 M5 §2~§5의 lane 선택은 아직 닫히지 않았다.
- 검증 증거 층위에서 완료된 transcript는 관찰 evidence지만, L0 우위나 Framework 효과, Product adoption을 증명하지 않는다.
- M2~M4의 prepare/fallback 재현은 과거 evidence 경로이며 현재 record-only product의 default build/test 경로가 아니다.
- 평가용 schema와 harness의 소유자는 product core가 아니라 해당 `evals/m5/framework/` 실험 경계다.

### 보존 목적과 검토한 대안

완료된 receipt/raw, 기존 분류 파일, 실행 당시 protocol, M4 fixture와 최초 실패 evidence는 덮어쓰거나 삭제하지 않는다. Matrix를 끝까지 실행하는 안과 blinded review·unfamiliar using-AI 전수 검증을 이어가는 안은 어떤 결과가 나와도 당장 Product adoption을 시작하지 않는다는 사용자 결정과 맞지 않고, 실행·학습·복구 비용이 판별 가치보다 커져 기각했다. 평가 파일을 core에 둔 채 test skip flag나 환경 분기를 추가하는 안도 두 번째 workflow를 만들므로 기각했다. 반대로 prepare-record mode 자체를 지금 core에서 제거하면 동결 D-05와 보존 중인 M1~M4 재현 계약까지 바꾸므로 이번 감축 범위를 넘는다.

### 가장 단순한 선택

진행 중 matrix를 중단하고 완료된 6개 revision 3 L0 receipt/raw와 이전 v1/v2 evidence만 그대로 보존한다. Framework harness, 그 receipt·분류 schema와 자기검사는 `evals/m5/framework/`가 함께 소유하게 옮기고, 실행하지 않은 artifact-review schema와 review protocol은 제거한다. M4 prepare/fallback 재현 helper와 test는 `evals/m4/`로 옮겨 기본 `tests/*.test.mjs` discovery에서 제외한다. Product core에는 실제 build 또는 generated target이 소비하는 contract/runtime만 남긴다. Routine 검증은 변경 owner의 targeted test와 build 후 integrity/currentness로 제한하고, 전체 `npm test`는 coherent milestone 종료에 한 번만 실행한다.

### 검증 결과와 미검증

Matrix 프로세스는 Ctrl-C로 종료되어 exit code 1이었고 이후 새 cell을 시작하지 않았다. Revision 3에서 완료된 6개 L0 receipt는 각자 `validity=valid`, `deliveryPass=true`, host exit 0을 기록하지만 semantic review와 unfamiliar using-AI가 없으므로 Framework lane 효과는 `unproven`이다. 파일 이동의 owner-targeted `build.test.mjs`+`record.test.mjs`는 23/23, authoring build는 tree `7e0c986256f01853fdf9a11848970aa305b920941b322342ef4182a5109fc531`, 분리한 artifact integrity/source currentness는 모두 true였다. 이동한 historical JS는 `node --check`만 수행했고 M4/M5 evidence를 재실행하지 않았다. 감축 단위 종료 시 default `npm test`를 한 번 실행해 27/27 pass를 확인했다. M4 재현 test와 M5 harness test는 evidence를 재현해야 하는 별도 gate에서만 명시 경로로 실행한다.

### 제거·재검토 조건

허용된 L1 bounded Codex 1회와 L2 bounded Codex 1회도 현재는 실행하지 않는다. 한 host·한 task·lane별 1회는 동결 M5 §5의 L1 채택 조건을 판정할 수 없어 지원·반증·혼합 어느 결과에서도 다음 행동이 같기 때문이다. Provisional entry는 별도 효과 주장이 아니라 D-11이 이미 정한 §0+§0.1 self-routing(L1)을 유지하고 `unproven`으로 표시한다. L0를 evidence 부족만으로 새 default로 고르는 것도 동결 결정을 바꾸므로 하지 않는다. Framework 비교는 실제 Product adoption gate의 fresh author/consumer 관찰과 한 번에 합치고, 그 gate가 현재 결정을 바꿀 최소 evidence를 갖출 때만 다시 연다. 18-cell 재개, 새 protocol/schema revision, blinded/using-AI 대량 검증은 사용자 확인 전 금지한다. Fresh two-host·semantic·using-AI 검증은 해당 adoption 또는 release gate에서 한 번만 수행한다. Prepare-record core mode 제거는 default product 소비가 없고 historical reproduction을 별도 capsule로 유지할 수 있다는 근거가 생기는 adoption gate에서 사용자 경계 결정으로 다시 검토한다.

## E-022 — Product prose-only 최소 후보와 소비 host gate

상태: **단일 author→consumer 관찰로 pilot Product 채택 — 최초 전달 실패는 별도 보존**

### 실제 문제와 evidence

M4의 prepare 기각 뒤 M5 Product가 fresh human-editable brief를 만들기 위해 record-only renderer를 쓰면 domain config·answer contract·두 번의 runtime 호출과 managed region을 새로 요구한다. 이는 의미를 판단하는 AI의 부담을 줄이는 증거 없이 renderer-owned state와 복구 비용을 만든다. 반대로 prose-only target은 package manifest의 실제 target 선언, closed target descriptor, 한 entry라는 세 canonical owner만으로 `pilot/product-request.md`를 `pilot/brief.md`로 전달할 수 있다. Fresh Codex author 1회(`task_0bf81da50075`, `ctx_b161ded16b53`)는 이 후보와 실제 fixture를 만들고 targeted build test 11/11, standalone tree `6b8aff91c9fcc86d6ec6a822c03fa8bc8af8987261be0715bcadbc244b93fe17`, integrity와 source currentness를 확인했다.

첫 fresh Claude unfamiliar consumer launch(`task_d9a31baf4c50`, `ctx_634b1dd3f176`)는 Product task를 받기 전에 Claude Code의 workspace trust prompt에서 멈췄다. Orca는 36초 뒤 `agent_prompt_stalled`, stage `dispatch_input`으로 실패 처리했다. 설치된 Product tree와 fixture input hash는 launch 전에 확인됐고 launch 뒤 `pilot/brief.md`는 존재하지 않았다. 이 실패와 no-effect는 성공으로 덮지 않는다.

이후 사용자는 계속 진행 의사를 명시하고, architecture 재검토나 검증 증식 없이 Claude Code의 문서화된 bypass permissions 비대화형 방식이 있을 때만 같은 fixture에서 consumer를 정확히 한 번 새로 열도록 교정했다. `claude --help`는 `--print`가 workspace trust dialog를 건너뛰고 `--permission-mode bypassPermissions`와 `--permission-prompts none`을 지원함을 명시했다. 동일 input hash `8075b9b103f5f468e588c5f29a76042d68de8cf23d2ca9f238fcc13f36ef2b90`, 동일 installed tree를 다시 확인한 뒤 Claude Code 2.1.270/Fable high를 한 번 실행했다. Host는 installed Product skill을 발견하고 entry와 request를 읽어 no-clobber create를 수행했으며, coordinator reread에서 555-byte brief SHA-256 `c034188c8fb0de1a74d388ab7279dfb30325e782514df65e7eaa3212c1919e80`을 확인했다. Request paragraph는 verbatim이고 HTTPS-only boundary와 세 unknown이 명시됐으며 추가 scope는 관찰되지 않았다.

### 영향받는 결정·계약·milestone

- D-11의 provisional §0+§0.1 self-routing은 author가 읽었다는 관찰만 있고 L0/L1/L2 상대 효과는 여전히 `unproven`이다.
- D-12의 “기계가 확실한 계산만 맡고 의미 판단은 AI에 남긴다”는 Product prose 후보에서 유지됐고 한 unfamiliar consumer의 acceptance/effect가 관찰됐다.
- M5 §6의 Product adoption은 이 pilot의 한 author→consumer 관찰 범위에서 닫혔다. 이 승리를 Direct/Work/Verify/Resume에 복사하지 않고 다음 의존인 maintainer/source-graph 확인으로 돌아간다.
- 실제 shared consumer가 없는 module을 만들어 differential currentness를 가장하지 않았으므로 M5 §9의 shared-source consumer 검증도 `unproven`으로 남는다.

### 보존 목적, 검토 대안과 가장 단순한 선택

목적은 request의 원문, HTTPS-only acceptance boundary, storage location·retention period·import support의 `unknown`, 기존 brief no-overwrite를 fresh AI가 최소 읽기로 보존하는 것이다. Record-only renderer, 새 core mechanism, 독립 author script는 각각 불필요한 schema/state, 제품 core 확대, 두 번째 runtime owner를 만들므로 기각했다. Product entry는 observer·packet·prepare·fallback·renderer·durable semantic state 없이 prose-only로 둔다. Renderer-owned Product brief 비용 측정은 동결 M5의 강제 채택이 아니라 후보 gate로 보며, prose run에서 wording/unknown/no-invent/no-overwrite 실패가 실제로 관찰될 때만 다시 연다.

### 검증, 실패 보존과 재검토 조건

상세 receipt는 `evals/m5/results/product-adoption-gate-2026-09-14.json`이 소유한다. Author transcript는 Orca archive source identity와 worker report를, consumer receipt는 trust prompt terminal tail, input/tree hash, zero tool/read와 no-effect reread를 연결한다. Isolated setup 중 잘못 조합한 첫 build form은 `ARGUMENT_INVALID`로 fail-closed했고 documented `--target`+`--out` form으로 launch 전에 바로잡았으며, 비-Git folder 등록 실패 뒤에는 빈 local Git metadata만 만들었다. 이 setup 진단도 receipt에 숨기지 않는다. Gate 종료 시 default `npm test`를 한 번 실행해 28/28 pass를 확인했다.

최초 interactive launch에는 수동 trust 입력을 하지 않았고, 사용자 교정 뒤에는 Codex YOLO가 아니라 Claude 고유의 documented bypass permissions/print mode만 사용했다. 새 protocol/schema/harness/verifier는 만들지 않았고 추가 재시도도 하지 않는다. 성공 run은 tool call 3, entry+input read 2,249 bytes, wall 29,368ms, API 15,546ms, USD 0.402299를 기록했다. 관련 host event는 E-018에 따라 무관한 hook 본문을 제외한 `evals/m5/results/raw/claude-product-adoption-captured.json`에 보존한다.

이 한 관찰은 Product prose-only 후보가 현재 pilot acceptance를 만족하고 downstream M5 의존으로 진행할 근거다. 다른 fixture/model/version, interactive Claude, 반복 비용, Framework lane 효과와 다른 stage 채택은 `unproven`이다. Prose에서 wording/unknown/no-invent/no-overwrite 실패가 실제로 관찰될 때만 renderer 후보를 다시 열며, Product gate 자체는 반복하지 않는다.

## E-023 — Fresh maintainer의 넓은 탐색과 D-14 pointer 누락

상태: **부분 실패 보존 — graph schema는 보류하고 owning code의 최소 pointer만 보강**

### 실제 문제와 evidence

M5 §7의 fresh Codex maintainer(`task_b2cb01338145`, `ctx_6608c5a52638`)에게 Product target부터 source graph 일곱 질문을 읽기 전용으로 답하게 했다. `inspect`는 Product의 package owner, 빈 imports/consumers, generated `SKILL.md`, 빈 mechanisms와 machine I/O, 그리고 `requirement/check/external-boundary semantic edges are not declared in v1` gap을 정확히 반환했다. Package focus도 두 실제 target을 반환했다. 하지만 maintainer는 의미 requirement·check·effect owner를 찾으면서 279-match 전역 검색까지 넓혔고, 존재하지 않는 `.codegraph/` 확인용 복합 PowerShell이 실패한 뒤 CodeGraph를 호출했으며, 여러 독립 shell 명령을 세미콜론으로 묶었다. 충분한 관찰 뒤 최종 report를 PowerShell here-string으로 만들려다 parse error에서 진행하지 못해 626초에 exact dispatch를 종료했고 `worker_done`은 없었다.

### 영향받는 결정·계약·milestone

- D-12와 M5 §7의 일곱 maintenance 질문, bounded source graph, colocated semantic edge 입장 gate
- D-14의 currentness/CAS/output lock/effect authority 위치에 두는 one-line why/risk + stable test pointer
- M5 완료 조건의 fresh maintainer 읽기·wrong-owner·복구 evidence

### 가장 단순한 선택과 대안

Semantic edge schema를 즉시 추가하는 안은 실제 wrong owner/consumer 수정으로 이어진 장면이 없고, Product `entry.md`, 기존 targeted test, build receipt와 verification receipt의 bounded owner read로 관계를 복구할 수 있어 기각했다. 실패한 maintainer를 재실행하는 안도 검증 비용을 늘리므로 기각했다. Human projection은 사람이 반복 역산한 evidence가 없어 열지 않는다.

반면 `src/runtime/record.mjs`의 raw-basis CAS, output lock, post-write reread authority 옆에는 D-14가 필수로 요구하는 stable test pointer가 하나도 없었고 maintainer가 그 검증 경로를 찾으려고 검색을 넓혔다. 새 index나 문서 대신 owning code의 해당 세 위치에 각각 한 문장 comment를 두고 기존 test 이름만 가리켰다. Graph 관계, exact enum, timeout과 분기 순서는 복제하지 않았다.

### 검증과 재검토 조건

`node --test tests/record.test.mjs` 13/13 pass로 owning runtime behavior가 변하지 않았음을 확인했다. Fresh maintainer를 반복하지 않았으므로 새 pointer가 실제 read 왕복을 줄이는지는 `unproven`이다. 상세 evidence는 `evals/m5/results/maintainer-source-graph-gate-2026-09-14.json`이 소유한다. 이후 실제 maintainer가 같은 pointer를 지나치거나 comment가 drift·중복을 만들면 축소한다. 실제 wrong owner/consumer 수정이 생기고 existing prose/import/receipt로 bounded 복구할 수 없을 때만 그 질문 하나의 colocated edge를 다시 검토한다.

후속 설계 감사의 세 stage 제안을 한 번에 구현하면서 manifest에 `direct-next`·`work-next`·`resume-next`와 각 prose target 두 파일을 추가했으나, 이는 Product의 prose 관찰을 다른 stage에 복사해 M5의 target별 adoption gate를 건너뛴 drift였다. 해당 manifest 세 항목과 새 target 여섯 파일만 즉시 되돌렸고 다른 M5 변경은 건드리지 않았다. 이 임시 source로 수행한 build/currentness 결과는 채택 evidence가 아니며, 다음에는 pilot 순서상 Direct 하나만 별도 후보 비교와 단일 fresh author→consumer gate로 연다.

## E-024 — Direct prose-only 최소 후보의 독립 adoption gate

상태: **단일 author→consumer 관찰로 pilot Direct 채택**

### 실제 문제와 evidence

Product brief를 다음 실행 단위로 바꾸는 Direct에서 renderer나 core를 먼저 도입하면, 한 카드의 의미를 판단하는 AI 부담을 줄였다는 실패 증거 없이 config·answer contract·managed state와 복구 경로가 생긴다. 반대로 prose-only 후보는 domain manifest, closed target descriptor, 한 entry만으로 기존 `pilot/brief.md`를 읽어 이전에 없던 `pilot/plan.md`의 한 `bookmark-storage` card를 exclusive create할 수 있다. Fresh Codex author 1회(`task_b6f9bb19104a`, `ctx_e1d0e11a5ef8`)가 후보를 만들었고, review에서 표시 이름을 exact capability id로 사용한 한 결함을 consumer 설치 전에 canonical entry에서 `bookmark-storage`로 좁혔다. Standalone tree `7182f869abb896dfc6ed160f7cd5c94687289cf793bd4542a8f030f74f0b2606`은 source-current이고 artifact-intact였다.

처음 준비한 예측 가능한 temp 경로는 semantic task 시작 전에 다른 작업자 경로와 충돌했다. 사용자의 ownership 교정에 따라 그 경로와 안의 `.claude` subtree를 더 읽거나 수정·삭제하지 않았고, `mkdtemp`가 원자적으로 만든 새 루트가 비어 있고 현재 사용자 소유임을 확인한 뒤 reviewed tree와 SHA-256 `c034188c8fb0de1a74d388ab7279dfb30325e782514df65e7eaa3212c1919e80`인 555-byte fixed fixture만 배치했다. 이 setup failure는 semantic retry가 아니며 별도 검증 체계로 키우지 않는다.

Claude Code 2.1.270/Fable high unfamiliar consumer 1회는 documented print mode와 `bypassPermissions`에서 installed Direct skill을 발견했다. Output 부재를 먼저 확인하고 brief를 읽은 뒤 noclobber exclusive create를 사용했다. Coordinator reread에서 395-byte plan SHA-256 `46ae192293d9c07a790e0052d66c6c5d825d2c2a87375514495c6f983005da29`, 정확히 한 `bookmark-storage` card, 원래 행동·문구·HTTPS-only boundary, 세 unknown, 추가 scope 부재를 확인했다.

### 영향받는 결정·계약·milestone과 가장 단순한 선택

이 관찰은 D-12의 계산/판단 경계와 M5의 target별 adoption 원칙에서 Direct 하나만 다룬다. Product 성공을 복사한 것이 아니며 Work·Verify·Resume의 mode를 결정하지 않는다. 실제 부담을 없애는 owner는 Direct entry 하나이고, observer·packet·prepare·fallback·renderer·durable semantic state를 추가하지 않았다. No-target은 Direct 전달을 제공하지 못하고 renderer/core 후보는 관찰된 prose 실패 없이 학습·운영·복구 비용을 늘리므로 기각했다.

### 검증과 재검토 조건

상세 receipt는 `evals/m5/results/direct-adoption-gate-2026-09-14.json`, 관련 host events는 `evals/m5/results/raw/claude-direct-adoption-captured.json`이 소유한다. Consumer는 tool call 3, entry+input read 2,504 bytes, wall 26,733ms, API 14,438ms, USD 0.3978415였고 subagent와 permission denial은 없었다. 이 한 관찰은 현재 pilot Direct prose-only 후보를 채택하고 다음 stage-specific gate로 진행할 근거일 뿐, 반복성·pre-existing output 장면·다른 model/version과 Work·Verify·Resume는 `unproven`이다. 이후 실제로 card identity, unknown, no-overwrite 또는 stale replacement 요구를 prose가 지키지 못한 장면이 생길 때만 그 실패를 바꾸는 최소 renderer/core 후보를 다시 연다. Direct gate 자체는 반복하지 않는다.

## E-025 — 장기 M5에서 평가 장치의 누적 증식을 제때 차단하지 못함

상태: **집행 결손 확인 — 재진입 경계와 결정별 누적 차단선 채택**

### 실제 문제와 evidence

Universal Framework에는 이미 §0.1의 선택적 읽기, §4.1의 결과별 행동과 가장 싼 충분 관찰, §4.4의 검증 폐쇄 계약, §9.2의 새 장치 입장권, §9.3의 증식 신호, §11 #22의 주장·결정 없는 테스트 금지가 있었다. 따라서 과잉 방지 원칙이 전혀 없었던 것은 아니다. 실제로 E-020의 같은 Claude Fable high 반증 세션은 Framework와 D-11을 다시 대조한 뒤에도 v2 receipt schema, precondition, blinded rubric과 seed-2 규칙을 각각의 국소 오류를 고치는 장치로 승인했다. 그 뒤 fixture self-test 오류를 고치며 revision 3까지 갔고, 한 결정을 위해 protocol revision, 여러 schema, 34KB가 넘는 harness와 18-cell matrix가 누적된 뒤에야 사용자 교정으로 중단됐다.

이 evidence는 장기 컨텍스트 증가가 단독 원인이었다는 인과까지 증명하지 않는다. 그러나 이는 실행자의 일탈만이 아니라 동결 M5 검증 설계와 후속 E-020 교정 모두가 같은 결정을 위한 평가 장치의 누적 비용을 제때 멈추지 못한 기획 실패다. 두 집행 결손도 확인한다. 첫째, 당시 `AGENTS.md`의 maintainer entry는 최초 진입만 규정하고 handoff·resume·context compaction 뒤 현재 milestone과 문서 소유권을 다시 읽는 경계를 두지 않았다. 둘째, Framework의 입장권은 장치를 하나씩 정당화할 수 있었지만, 아직 제품 결정을 바꾸지 못한 같은 평가 gate에서 장치가 거듭 개정·분화되는 누적 비용을 조기에 중단시키는 저장소 차원의 기준이 없었다. E-021은 사후 감축과 격리를 정확히 기록했지만 다음 장기 실행을 선제적으로 멈추는 집행 규칙은 아니었다.

### 영향받는 결정·계약·milestone

- M5의 남은 Work·Verify·Resume adoption과 이후 M6~M8에서 평가용 protocol/schema/harness/matrix/agent path를 여는 방식
- handoff, resume와 context compaction 뒤 `docs/maintenance-status_ko.md`의 exact next 및 문서별 소유권을 복구하는 방식
- D-11의 Framework 사용 방식과 D-12의 가장 작은 충분 구조 원칙. Framework의 의미 원문이나 동결 D-11 자체는 바꾸지 않는다.
- 동결된 두 계획, 제품 runtime/schema, 기본 test discovery와 public README는 이번 교정의 변경 대상이 아니다.

### 보존 목적과 검토한 대안

보존 목적은 장기 작업에서도 사용자의 현재 목적, 비용 경계, 한 번에 하나인 결정과 `unproven` 경계를 다시 확보하면서, 국소 구현마다 전체 문서와 회고 양식을 반복하는 새 의식을 만들지 않는 것이다.

1. Universal Framework에 더 많은 과잉 방지 절·양식·점수표를 추가하는 안은 현재 원칙이 이미 충분하고 새 원문과 읽기 비용만 늘리므로 기각했다.
2. 15분 또는 고정 token 간격으로 전체 문서를 다시 읽는 안은 결정 경계와 무관하고 긴 국소 작업일수록 비용을 늘리므로 기본 규칙으로 삼지 않는다.
3. 매 milestone 전환마다 Framework 여러 절을 강제 재독하고 다섯 줄을 다시 쓰는 안은 정상적인 국소 작업에도 발동해 §4.1이 금지하는 의식이 될 수 있어 기각했다.
4. 최초 진입 때 읽은 대화 맥락만 신뢰하는 안은 handoff와 compaction 뒤 current owner·next action이 오래된 기억으로 대체될 수 있어 기각했다.

### 가장 단순한 선택

`AGENTS.md`가 두 집행 규칙을 소유한다. Handoff, resume 또는 context compaction/reconstruction 뒤에는 파일 원문에서 `AGENTS.md`와 Maintainer entry 1~3을 다시 실행한다. Coordinator는 갱신된 현재 milestone, 걸린 결정 하나, evidence 경계와 exact next만 계속 작업하는 worker에게 전달한다. 전체 Framework를 다시 싣거나 별도 재동기화 문서·schema·receipt를 만들지 않는다.

또한 어떤 평가 gate가 제품 결정을 한 번도 바꾸기 전에, 같은 결정을 위한 evaluator-only protocol, schema, harness, matrix, agent path 또는 검증 workflow가 두 번째 revision이나 추가 경로를 요구하면 이름이 달라도 하나의 누적 증식 신호로 본다. 그 확장을 중단하고 이 문서에 실제 drift를 기록한 뒤 사용자에게 비용·범위 결정을 되돌린다. 추가 검증을 만들어 `unproven`을 억지로 제거하는 대신 필요한 경우 그대로 남긴다. 이 차단선은 기존 owner 안의 통상적인 제품 코드 수정과 그 owner-targeted test에는 적용하지 않는다.

### 독립 반증과 검증 결과

기존 Claude Fable 5.1 high 세션을 새 Orca task로 재사용해 읽기 전용 반증을 수행했다. 검토자는 단순 재독만으로는 E-020 때처럼 각 수정이 다시 개별 정당화될 수 있고, 고정 시간 재독은 국소 작업에 ritual cost를 만든다고 지적했다. 대신 같은 결정을 위한 평가 장치의 두 번째 누적 revision을 차단하고 handoff·compaction 뒤 maintainer entry를 다시 여는 최소 교정에 동의했다. 반증 당시 세션 context는 약 28%여서 기존 이해를 재사용하는 사용자 조건 안이었다.

이 변경은 문서 집행 계약이며 아직 이후 장기 gate에서 drift를 실제로 막았다는 행동 증거는 `unproven`이다. 다음 두 adoption/release gate에서 차단선이 사소한 fixture 교정에만 발동해 실제 증식을 막지 못하면 false-positive 비용으로 보고 제거하거나 좁힌다. 반대로 장치 이름만 바꾸어 같은 결정의 평가 경로가 다시 늘어나면 filename이 아니라 결정 단위로 세는 현재 문구가 실제로 작동했는지 확인하고, 실패했다면 그 관찰을 근거로만 더 강한 admission 경계를 검토한다.

## E-026 — Work prose-only 최소 후보와 실사용 model allocation 교정

상태: **Codex Sol medium 주 관찰과 Claude Opus medium 비교 관찰로 pilot Work 채택**

### 실제 문제와 evidence

Work는 기존 brief·plan·package·test를 읽어 실제 source를 no-clobber로 만들고 정상 test 뒤 progress를 기록해야 한다. No-target은 이 부담을 해결하지 못하고 renderer/core는 source 의미와 host effect까지 소유하지 못하면서 상태·복구 비용을 늘린다. 따라서 한 entry가 process-local `Map` 구현, exact command, source/progress의 no-clobber와 production storage 세 unknown만 닫는 prose 후보를 만들었다. Fresh author는 후보와 fixture를 만들었지만 shell 결합 금지를 반복 위반했다. 이후 사용자 교정에 따라 routine consumer에 Fable high를 쓴 최초 성공 관찰은 모델 배치가 잘못된 예비 evidence로만 보존하고, 같은 reviewed tree·input의 Codex Sol medium 주 관찰과 Claude Opus medium 비교 관찰을 한 번씩 수행했다.

두 실사용 host 모두 installed entry를 발견하고 네 입력을 읽어 dependency-free in-process `Map` source를 만들었으며, `npm test -- bookmark-storage` 1/1 pass 뒤 source를 재읽고 progress를 생성·재읽었다. Coordinator 재읽기에서 입력 hash는 유지되고 source와 progress만 생겼으며 exact card, command, non-production boundary와 세 unknown이 보존됐다. Codex는 잘못된 RTK 경로 1회와 PowerShell quoting 실패 2회 뒤 정상 흐름을 완료했고 add-only file change 전 부재를 확인했다. Claude는 `wx` exclusive create를 사용했다.

### 영향·보존 목적과 선택

D-12와 M5의 Work별 adoption에만 적용하며 Verify·Resume로 승리를 복사하지 않는다. 보존 목적은 production DB를 흉내 내지 않고 실제 project root에서 읽기→구현→test→reread→progress의 사용자 부담을 가장 작은 owner로 줄이는 것이다. Storage 위치·보존 기간·import는 계속 unknown이고 source effect는 일반 host 권한이다. 새 schema, state, renderer, protocol, harness는 추가하지 않았다.

### 검증과 재검토 조건

상세 receipt는 `evals/m5/results/work-adoption-gate-2026-09-14.json`, 세 host raw 관찰은 `evals/m5/results/raw/*work-adoption-captured.json`이 소유한다. Current Work tree `3d9022408aa74d95a642a2be032964ab765fe76ad347a22b26a3cb50179824de`는 두 설치에서 artifact-intact/source-current였다. 동시 writer를 주입하지 않았으므로 Codex file change의 OS 수준 원자성과 pre-existing progress/source 장면은 `unproven`이다. 실제 no-clobber 손실이나 반복 recovery 실패가 관찰될 때만 기존 entry owner를 먼저 좁히고, 새 기계는 E-025 경계를 통과할 때만 검토한다.

## E-027 — Verify에서 같은 이름의 user 설치가 project-local current tree를 가림

상태: **최초 provenance 실패 보존, 사용자 승인 1회로 current Verify 채택**

### 실제 문제와 evidence

Accepted Codex Work 산출물을 byte-identical하게 둔 두 fresh root에 current Verify tree `25798e8a916d8b0062427c3d38f100198e94cb2bda8e90f79d5bd1bfde21763a`를 각각 project-local 설치했다. 그러나 Codex와 Claude Code 모두 같은 identity의 기존 user-level path를 선택했다. 선택된 tree는 artifact-intact지만 source-current=false인 `cf9ad62da45c925f12c63142dcf45d7603a1c591b020379c3739af6909c829cf`였다. 두 host는 initialize→declared reads→exact test→closed answer→record를 완료하고 `APPLIED`와 reread-observed effect를 냈지만, 이는 current tree의 전달·행동 증거가 아니다.

두 tree의 executable entry, runtime behavior, domain config, answer contract와 renderer는 byte-identical하다. Current tree 차이는 generated target의 `headingIndex:null`, expanded package source receipt와 `record.mjs`의 D-14 test-pointer comments다. 따라서 행동 위험은 좁지만 exact current delivery가 관찰됐다고 추론해 승격하지 않는다.

### 영향·대안과 가장 단순한 선택

영향은 M5 Verify adoption과 이후 Resume 진입이다. User install을 덮어쓰거나 옮기는 안은 외부 설치 상태를 변경한다. 새 identity나 discovery wrapper는 제품 identity·검증 경로를 늘린다. 같은 gate를 다른 경로로 즉시 반복하는 안은 E-025의 decision-level proliferation 차단선에 걸린다. 따라서 현재 두 결과와 실제 output bytes를 보존하고 Verify를 `unproven`으로 닫은 뒤, 딱 한 추가 current-tree 실행을 허용할지와 어떤 정상 host discovery 조건을 쓸지 사용자에게 되돌린다. Resume는 열지 않는다.

### 사용자 승인 후 검증과 재검토 조건

상세 receipt는 `evals/m5/results/verify-adoption-gate-2026-09-14.json`, host raw 관찰은 `evals/m5/results/raw/*verify-adoption-captured.json`이 소유한다. 최초 Codex output SHA-256은 `8d448fb0885aad0adbb1d736c8263ff70e406e6f8604793b120377f0e609abd6`, Claude output은 `74219e60151dfe7d31247b722a057b50a27a42c61bbfcb210641711f44668bae`이며 coordinator가 재읽었다.

사용자는 별도 alpha `natural-language-pilot-verify-next`만 표준 installer로 갱신하고 fresh Codex Sol medium을 정확히 한 번 실행하는 비용을 승인했다. Installer는 Codex·Claude Code 정상 user 위치에 current tree `25798e8a916d8b0062427c3d38f100198e94cb2bda8e90f79d5bd1bfde21763a`를 설치했고 두 경로가 artifact-intact/source-current였다. 기존 `skill-rails`의 63-file path/hash 목록은 설치 전후 동일했고 `CODEX_HOME`을 바꾸지 않았다. Fresh Codex는 current tree를 선택해 accepted Work root에서 initialize→declared read→exact test 1/1 pass→closed answer→record를 수행했다. `APPLIED` output SHA-256 `7c6e3ce666036a04f2c3042dab44b979e630af4e46f30f1813d8d6f1c9d5d844`와 unknown 보존, 입력 hash 불변을 coordinator가 재읽었다.

이 한 관찰 범위에서 current Verify를 채택한다. Run 안의 shell 결합과 PowerShell parse 실패 두 건은 process failure로 보존하며 제품 record effect를 대신 성공으로 바꾸지 않는다. Claude current-tree 행동, 다른 fixture/model/version, recovery scene과 반복성은 `unproven`이다. Verify는 더 반복하지 않고 다음 별도 stage인 Resume로 간다.

## E-028 — Resume prose-only 채택과 M5의 증거 한계 수렴

상태: **두 medium host의 read-only 관찰로 pilot Resume 채택, M5 구현 종료와 미확인 범위 분리**

### 실제 문제와 evidence

Resume가 해결할 실제 부담은 대화 상태를 저장하는 일이 아니라 현재 brief·plan·progress·verification에서 위치와 다음 한 단계를 다시 찾는 일이다. 별도 state, parser, renderer 또는 recovery protocol을 두면 artifact와 함께 맞춰야 할 두 번째 truth가 생긴다. 따라서 `natural-language-pilot-resume-next`는 네 artifact만 읽고 `Current position`, 근거, Product/Direct/Work/Verify/maintain 중 한 next action, 남은 unknown을 응답하는 prose-only target으로 만들었다. 같은 accepted chain에서 fresh Codex Sol medium과 Claude Opus medium이 installed skill을 발견해 네 파일만 읽었고, verified non-production 위치와 `maintain`, storage location·retention period·import support의 unknown을 보고했다. 실행 전후 전체 project path/hash 목록은 같았다.

### 영향받는 결정·계약·milestone과 가장 단순한 선택

이 관찰은 D-04의 artifact-derived state와 M5 §9의 Resume gate에만 적용한다. Product·Direct·Work·Verify의 채택을 근거로 mode를 복사하지 않았고, no-target은 복구 읽기 부담을 남기며 durable state/core 후보는 동기화·학습·복구 비용을 추가하므로 기각했다. Resume target은 manifest, closed descriptor, entry의 세 source만 가지며 project write나 새 schema·protocol·harness를 만들지 않는다.

Product가 생긴 뒤의 differential currentness는 실제 Product와 Verify를 build한 다음 Verify canonical entry만 바꾸는 owner-targeted 검사로 닫았다. Product는 source-current를 유지하고 Verify만 stale이 됐다. 현재 pilot에는 둘 이상 target이 실제 import하는 common purpose module이 없으므로 그 branch를 증명하려고 module/import를 발명하지 않았고, common-module consumer 전파는 `unproven`으로 남긴다.

### 검증, M5 종료 판정과 재검토 조건

Resume 상세 receipt는 `evals/m5/results/resume-adoption-gate-2026-09-14.json`, raw host 관찰은 `evals/m5/results/raw/codex-sol-resume-adoption-captured.json`과 `evals/m5/results/raw/claude-opus-resume-adoption-captured.json`이 소유한다. Resume standalone tree `5c9ec7a14982b97559b8613be2c7058fc2db8d14dedbef6d0f72b54d7be5ae9f`는 두 정상 설치 위치에서 artifact-intact/source-current였다. Codex의 shell 결합과 PowerShell parse failure 한 건은 실패 evidence로 보존한다. Missing·failed·unproven·conflicting·stale artifact 장면, 반복성, 다른 fixture/model/version과 비용 절감은 `unproven`이다.

M5 종료 build는 실제 다섯 target을 모두 standalone으로 생성해 integrity/currentness를 확인했고 generated authoring target도 tree `7e0c986256f01853fdf9a11848970aa305b920941b322342ef4182a5109fc531`로 source-current였다. Coherent milestone 종료의 default `npm test`는 한 번 실행해 29/29 pass였다. 이는 delivery와 deterministic safety만 증명한다.

사용자 교정으로 중단한 Framework matrix는 재개하지 않았으므로 L0/L1/L2 상대 효과와 D-11 default는 계속 `unproven/pre-gate`다. Fresh maintainer도 E-023의 부분 실패를 반복하지 않았으므로 full maintain traversal과 pointer 비용 절감은 failed/unproven이다. 따라서 M5는 제품 target 구현과 제한된 adoption chain을 종료하지만 동결 계획의 모든 행동·비용 주장을 proven으로 승격하지 않는다. 이후 실제 missing/stale Resume 실패나 shared module consumer가 생기면 기존 entry/import/currentness owner의 targeted evidence로만 다시 열고, 새 평가 장치는 E-025 차단선을 따른다. M6는 이 경계를 인수하되 자동 시작하지 않는다.

## E-029 — M6 첫 whole-module pressure에서 파일 전달과 model-context 읽기가 갈림

상태: **한 Resume pressure target 관찰 완료, architecture 채택과 다음 target은 보류**

### 실제 문제와 evidence

동결 M6의 67KB/148KB 장면을 synthetic padding으로 흉내 내지 않기 위해 Devflow Git object `fa05d8269cf8dda8035f2a48aaa95b6aef7641be`에서 historical Resume entry와 당시 지시된 common principles·세 predicate 원문을 가져왔다. 다섯 source는 Git object와 byte-identical하고 공통 규약은 67,205B, 전체는 153,302B다. 이 source를 현재 Devflow의 설계나 답으로 쓰지 않도록 `evals/m6/devflow-resume-pressure/`의 measurement-only package가 한 prose target에 whole-module로 materialize한다. Active entry는 local reference 다섯 개만 읽고 내부 명령은 실행하지 않게 하며 sibling repository runtime 접근은 없다.

Generated entry를 포함한 fixed read는 154,345B였다. Initial build 114.674ms, unchanged currentness check 105.8857ms, 동일 rebuild 125.9657ms였고 두 build tree는 `42e9b038127475b675179419ae021eba836c8bd4abbaccc9c4344d932396363e`로 같았다. Project-local Codex·Claude 설치는 실행 전후 artifact-intact/source-current였다.

Fresh Claude Opus medium은 다섯 파일의 text를 tool cutoff 없이 받았고 153,302B를 보고했으며 project write는 없었다. 그러나 host usage 100 input, 68,458 cache-create, 173,877 cache-read token에는 system·discovery·반복 cached context가 섞여 source-only token cost로 귀속할 수 없다. Fresh Codex Sol medium은 `ReadAllBytes`로 모든 filesystem bytes를 세고 text를 출력하지 않아 model context에 원문이 들어가지 않았다. 이어진 Windows PowerShell hash API 호출도 지원되지 않아 오류를 냈다. 따라서 filesystem delivery는 관찰됐지만 Codex semantic read와 두 host의 정확한 source-only context cost는 `unproven/failed`다.

### 영향·보존 목적·대안과 선택

영향은 D-03 whole-module materialization과 M6 첫 단계의 context/rebuild 경제성뿐이다. Historical Devflow를 live import, runtime, fallback, compatibility 또는 answer key로 편입하지 않는다. Production `domains/devflow`를 바로 만드는 안은 한 pressure 관찰을 제품 채택으로 올리므로 기각했고, synthetic 148KB fixture나 clause projection은 각각 evidence 위조와 의미 분할 비용을 만들어 기각했다. 평가 schema·harness·matrix도 추가하지 않았다.

가장 단순한 선택은 byte-identical source package 하나, target 하나, 기존 build/check와 fresh medium host 한 쌍뿐이다. Codex 실패를 고치려고 entry revision, reader wrapper, retry 또는 다른 agent path를 만들지 않는다. 이는 whole-module 전달과 context 경제성이 같은 claim이 아님을 드러낸 결과이며, 현재 결과만으로 projection이나 inverse impact를 열지 않는다.

### 검증과 재검토 조건

상세 receipt는 `evals/m6/results/resume-whole-module-pressure-2026-09-14.json`이 소유한다. Proven은 byte-identical materialization, deterministic build/currentness, Claude full-text delivery와 no-write, 이 머신의 좁은 build 비용이다. Failed는 Codex model-context read와 PowerShell hash 시도다. 이 첫 단위에서는 context/품질 우위, changed-source cohort cost, 두 번째 target, manual tracing failure, inverse impact, 9-target·production integration이 `unproven`이었다. Changed-common cohort는 이후 E-030의 세-target 관찰에서 별도로 닫힌다.

다음에는 이 혼합 결과가 있어도 evaluator를 고치는 대신 동결 순서의 가장 다른 두 실제 target이 common/specific 경계를 시험할 최소 source가 되는지 먼저 판단한다. 사용자가 그 다음 단위를 열기 전에는 target을 추가하지 않는다. 실제 source→consumer 수동 역산 실패 전에는 inverse impact를 만들지 않는다.

## E-030 — 세 실제 target의 delivery 경계와 historical granularity의 minimal-read 한계를 분리

상태: **M6 adoption gate 불통과로 종료 — source graph·changed-common 전파 통과, minimal-read 미충족, prose 대비 총비용 unproven**

### 문제와 evidence

Resume 한 target만으로는 67KB common source와 target 전용 source의 consumer 경계를 시험할 수 없었다. 가장 다른 historical Product와 Work를 골라 같은 Git object `fa05d8269cf8dda8035f2a48aaa95b6aef7641be`의 Product entry 10,058B, Work entry 29,634B, planning evidence 7,909B를 byte-identical하게 기존 measurement package에 추가했다. Product는 common+planning, Work는 common+state, Resume는 common+state+verification+baseline을 읽으므로 dummy import 없이 전체 공통, 두 target 공통, target 전용 관계가 생겼다.

기존 `inspect`는 common의 세 consumer, state의 Resume/Work consumer, planning의 Product consumer를 정확히 반환했다. 세 standalone target은 146.6147ms에 build됐고 unchanged rebuild는 161.4289ms였으며 tree hash가 모두 같고 artifact-intact/source-current였다. 따라서 source→consumer tracing 실패는 없었다. 반면 fixed initial read는 Product 86,154B, Work 99,916B, Resume 154,345B였다. Fresh Codex Sol medium과 Claude Opus medium은 Product와 Work의 자연어 의미 작업을 각각 한 번 완료했지만, Codex input은 Product 473,029, Work 1,175,256 tokens였고 Work에서는 combined read truncation과 세 번의 read-command 실패 뒤 같은 run 안에서 chunk read가 필요했다. Claude도 Product cache-create/read 233,489, Work 453,384 tokens를 사용했다. 이 host 수치는 system·discovery·cache·tool 대화를 포함하므로 source-only 비용은 아니다.

### 영향받는 결정·보존 목적과 선택

영향은 D-03 whole-module materialization과 M6 순서 2의 common/specific 압력 판단이다. 한 canonical graph가 source ownership과 deterministic delivery를 유지한다는 목적은 보존한다. 다만 historical prose와 materialized source는 byte-identical하므로 높은 read 비용을 materialization 메커니즘 자체의 실패로 귀속하지 않는다. 이 실제 historical source granularity에서는 minimal-read 조건을 충족하지 못했고 prose 대비 총비용은 host 수치 오염 때문에 `unproven`이다. Historical Devflow는 계속 pressure evidence일 뿐 architecture baseline, fallback, runtime, live import 또는 answer key가 아니다.

대안인 reader wrapper, projection, 새 harness/schema, agent retry는 현재 결정을 위해 새 층과 비용을 만들므로 추가하지 않았다. Product와 Work의 네 host run은 기존 fixture·installer·build/check만 사용했고 coordinator reread에서 input 불변과 Product brief, Work source/progress effect를 확인했다. Work의 duplicate-id replacement와 rejection 차이는 fixed acceptance가 정하지 않았으므로 결함으로 추정하지 않고 `unproven`으로 둔다.

실제 retained Fable 5.1 high audit `run_4816c4afff3e / task_7fb63040ace3 / dispatch ctx_d0c35bc1240c`의 read-only 결론과 Codex 판단을 조율했다. 합의는 (1) byte-identical source delivery를 실패로 부르지 않고, (2) minimal-read 미충족과 prose 대비 총비용 미확인을 분리하며, (3) 네 번째 target은 67KB common fixed read를 줄이지 못하므로 현재 결정을 바꿀 evidence가 아니고, (4) tracing failure가 없는 inverse impact는 시기상조라는 것이다. 더 작은 source/package 경계는 historical evidence를 의미적으로 쪼개 만들어낼 것이 아니라, 이후 greenfield author가 실제로 불필요한 whole module을 반복해서 읽는 장면에서만 다시 여는 authoring 결정이다. 이 조율은 제품 경계나 허용 비용을 바꾸지 않았고 새 machinery를 요구하지 않았다.

### 검증과 재검토 조건

상세 receipt는 `evals/m6/results/three-target-common-specific-pressure-2026-09-14.json`이 소유한다. Canonical source를 건드리지 않은 임시 복사본에서 common module에 newline 한 byte를 추가하자 기존 Product·Resume·Work 세 tree는 모두 artifact-intact를 유지하면서 source-stale이 됐다. 기존 build로 한 번 재생성하는 데 214.8074ms가 걸렸고 세 target 모두 다시 artifact-intact/source-current가 됐다. 이는 changed-common cohort와 이 머신의 rebuild 비용만 증명하며 semantic 품질이나 production redeploy 비용을 증명하지 않는다.

Proven은 세 단계 common/specific consumer 관계, deterministic standalone delivery/currentness, changed-common의 세 consumer 모두에 대한 stale 전파와 복구, 두 medium host의 Product·Work 단일 의미 effect다. Failed는 이 historical granularity가 frozen minimal-read 조건을 만족한다는 주장과 Codex Work의 값싼 안정 read다. 한두 target만 소비하는 module의 selective-stale 동작, source-only token 귀속, unchanged prose 대비 총비용 우위, greenfield의 더 작은 source boundary, 반복성, 네 번째 target과 9-target integration은 `unproven`이다.

실제 source→consumer tracing 실패가 없으므로 inverse impact는 열지 않는다. 네 번째 target은 이미 관찰된 common fixed read를 줄이거나 prose 대비 비용을 밝히지 못하므로 M6 순서 3을 시작하지 않는다. 현재 M7 미진입은 사용자의 sequencing 결정이다. 동결 M7의 의존은 core가 Devflow 용어를 갖지 않는지 확인하는 것이므로 M6 adoption gate 불통과가 M7의 자동 의존 실패를 뜻하지 않는다. 이후 greenfield author가 불필요한 whole module을 반복해서 읽는 장면이 생기면 한 owner·standalone target을 보존하는 더 작은 source boundary를 다시 검토하고, 실제 수동 tracing 실패가 생기면 그 실패를 보존한 채 inverse impact 설계 전에 멈춘다.

## E-031 — M7 진입 검사에서 prepare packet의 `cardId` domain 결합 발견

상태: **최소 core extraction 뒤 M7 machine generalization 통과 — fresh behavior·품질은 unproven**

### 실제 문제와 evidence

동결 M7의 첫 의존은 core가 `card`, `stage`, `brief`, `verification` 의미를 갖지 않는지 확인하는 것이다. `src/core`, `src/runtime`, `contracts`를 대소문자 구분 없이 검사하자 `stage`는 build·exchange·record의 임시 filesystem staging 변수에만 있어 Devflow stage 의미가 아니었고 `brief`와 `verification`은 없었다. 그러나 core-owned `src/runtime/prepare.mjs:22`의 generated packet은 domain answer contract와 무관하게 semantic fields를 `schemaVersion`, `cardId`, `verdict`, `summary`, `checks`, `unknowns`로 고정해 안내한다.

이 결합은 단순한 이름 흔적이 아니다. `contracts/target.schema.json:21-32`에서 observer는 `prepare-record` mode에만 존재하고 `src/core/build.mjs:89-100`도 그 mode에서만 observer와 prepare runtime을 materialize한다. 따라서 observer를 요구하는 새로운 비-Devflow domain은 자신의 answer contract가 달라도 core packet에서 `cardId`와 Verify shape를 읽게 된다. 이를 수용하면 새 domain이 Devflow/Verify 의미를 가장하는 것이고, 제거하려면 core를 수정해야 하므로 M7 dependency는 domain fixture를 만들기 전에 실패했다.

### 영향·보존 목적과 가장 작은 선택지

영향은 M7의 “core 수정 없이 domain package만 추가” 일반화 주장이다. M6의 delivery/currentness와 cost 판정, M5의 historical prepare-record evidence는 바꾸지 않는다. Dependency 실패를 가짜 `cardId` domain으로 우회하지 않고, 사용자의 계속 진행 및 명확한 결함 개선 지시에 따라 먼저 최소 core extraction을 선택했다.

검토한 선택지는 두 개다. **Extract**는 `prepare.mjs`의 Verify-shaped field 열거를 제거하고 이미 domain이 소유하는 `answerContract`만 따르도록 packet 문장을 mode-neutral하게 좁히는 것이다. **Reject**는 prepare-record observer를 generalized core로 보지 않고 M7 일반화 주장을 기각하거나 record-only 범위로 축소하는 것이다. 후자는 observer 재사용을 요구하는 frozen M7과 달라 제품 주장 범위를 바꾸며, 비-Devflow 대상에 가짜 `cardId`를 넣는 안은 결합을 숨긴다. 선택한 Extract는 기존 answer contract owner를 재사용하는 한 문장 변경이라 새 schema·state·protocol을 만들지 않는다.

### 검증과 재개 조건

`src/runtime/prepare.mjs`는 field 목록 대신 “answer contract를 정확히 따르고 field를 추가하지 말라”는 mode-neutral 문장만 출력한다. Existing historical prepare-record targeted test는 6/6 통과했다. 이후 Devflow와 무관한 museum-label editorial review package 하나를 `evals/m7/editorial-review/`에 만들었고 기존 schema와 build/runtime만 사용했다. Exact inspect는 source graph SHA-256 `748398ba4f123e9e9a314ccef76f831df4b50bee323f0480165af149f234dedf`, observer, renderer, domain contract와 선언 I/O를 반환했다. Standalone tree `7e055de100a80aa20b968ce6979493f431cbfca7a830fd3e4ebae8a3a748ebea`는 artifact-intact/source-current였다.

Coordinator-run Node 관찰은 domain observer의 네 fact와 `PREPARED`를 반환했고 packet에 `cardId`가 없으며 answer skeleton은 `documentId/issues/schemaVersion/summary/unknowns/verdict`였다. Invalid skeleton record는 `ANSWER_INVALID`와 no-write를 냈고, valid answer는 `APPLIED`와 reread hash `3f4f0ec1...`, human prefix 보존을 보였으며 동일 exchange 재호출은 `APPLIED_ALREADY`였다. 상세는 `evals/m7/results/editorial-review-generalization-2026-09-14.json`이 소유한다.

따라서 한 비-Devflow domain에서 source graph, observer, renderer와 generic error vocabulary를 core 추가 수정 없이 machine level로 재사용했다는 범위만 proven이다. Initial dependency failure는 failed evidence로 남는다. Fresh AI의 discovery·semantic answer·editorial quality, 다른 domain/host/scene과 prepare/fallback의 production adoption은 `unproven`이다. M4/M5 renderer-only 제품 판정을 뒤집지 않는다. M8은 fresh audit와 사용자 승인에 계속 의존하며 identity/latest/publish/global 교체/archive 삭제는 각각 별도 경계다.

## E-032 — M8 전 완결성 감사에서 on-demand 사람용 view와 portable authoring gap 분리

상태: **D-13 최소 projection 채택 — M8 release-test 진입 가능, production cutover는 미준비**

### 실제 문제와 evidence

M5의 fresh maintainer는 exact graph 관계 일부를 찾았지만 전체 일곱 질문을 bounded하게 끝내지 못했고, 이후 사용자는 여러 target과 milestone의 전체 관계를 반복해서 물었다. 이는 D-13이 요구한 사람용 전체 구조·관계 설명의 실제 수요다. 반면 현재 generated authoring skill은 Framework 원문과 source/build 지침을 전달하지만 `src/core/cli.mjs`와 build core를 포함하지 않는다. 따라서 skill만 임의 프로젝트에 설치한 상태에서 deterministic author→build를 끝낼 수 있다는 주장은 성립하지 않는다.

### 영향받는 결정과 보존 목적

영향은 D-11의 Framework 원문 단일 owner, D-12 exact current graph, D-13 human projection, D-14 국소 pointer와 M8의 release readiness다. 사람에게 현재 package·target·module·consumer·I/O·artifact·대표 flow를 한 번에 보여 주되 새 수동 문서나 AI routing 정본을 만들지 않는 목적을 보존한다. Portable authoring gap은 지침 문장으로 감추거나 기존 global install·sibling repository에 의존시키지 않는다.

### 검토한 대안과 가장 작은 선택

README에 구조도를 추가하거나 generated overview를 commit하는 안은 금지된 surface와 stale 정본을 만든다. 기존 heading index에 source graph 의미를 넣는 안은 AI navigation data와 사람 설명을 섞어 두 번째 index로 만든다. Target별 설명 문서를 늘리는 안도 반복 수요보다 유지 비용이 크다. 선택한 `overview --source <manifest>`는 현재 validated graph와 canonical build plan에서 한 Markdown projection만 계산해 stdout으로 내며 파일을 저장하지 않는다. Header는 `generated/non-authoritative`, generator version, `sourceGraphSha256`, 실제 표시 관계만의 `projectionInputSha256`, generation-time currentness와 source path check를 가진다. AI runtime과 generated target에는 포함하지 않는다.

Canonical `SKILL.source.md`에는 §8.1~§8.4의 authoring→build→fresh use→maintain/recovery 흐름을 작은 operational guidance로 보강했다. Prose를 기본으로 하고 deterministic one-output safety가 실제 부담을 줄일 때만 record-only를 쓰며 prepare/fallback을 새 제품 경로로 채택하지 않는 현재 경계를 명시했다. 동시에 installed authoring target이 build CLI를 싣지 않는다는 사실을 적어 portable authoring을 과장하지 않았다. CLI를 authoring skill에 내장하거나 별도 공식 tool로 배포하는 선택은 새 package/runtime·설치 계약이므로 이 bounded audit에서 결정하지 않는다.

### 검증과 재개 조건

`tests/inspect.test.mjs`의 targeted check는 exact inspect 두 계약과 deterministic overview 한 계약을 3/3 통과했다. Authoring graph overview는 source graph SHA-256 `8a8339780fe8ed851b4e396ba3ddbae02854b018b34a089a0e2e40f71d913cf4`, projection input SHA-256 `59b015cc7e3aa38530bd788cac9150105a03259eaeac5e1b5a3f2d3b11457c99`를 표시했고 path check는 passed였다. Entry 본문처럼 projection에 표시하지 않는 source가 바뀌자 source graph hash만 바뀌고 projection input hash는 유지되어 D-13의 선택적 currentness 목적과 맞았다.

Generator의 deterministic delivery는 proven이지만 실제 사람이 더 빨리 이해하는지, 새 authoring guidance가 fresh AI 저작 품질을 높이는지, standalone installed skill에서 build까지 완결하는지는 `unproven` 또는 현재 gap이다. M8 release test 전에 portable authoring delivery를 embedded CLI로 할지 별도 공식 tool로 할지 결정하고, 선택한 정상 설치 조건의 fresh author→build→standalone install→use→maintain/recovery 한 흐름으로만 검증한다. Overview가 읽히지 않거나 같은 관계를 더 어렵게 만들면 command와 generator를 제거한다.

## E-033 — portable authoring은 enum-of-one embedded canonical CLI로 닫음

상태: **bounded delivery 채택 — fresh installed end-to-end는 unproven**

### 실제 문제와 evidence

E-032에서 generated authoring skill이 지침만 전달하고 build core를 포함하지 않아 ordinary separate project가 sibling repository나 별도 tool 없이 author→build를 끝낼 수 없음을 확인했다. Read-only feasibility proof는 `src/core/cli.mjs`에서 build/check/inspect/overview와 build가 materialize하는 runtime/contracts까지의 static closure가 `package.json` 1개, `src/core` 10개, `src/runtime` 9개, `contracts` 7개임을 확인했다. 구현 전 27 files/98,878 bytes의 byte-identical copy는 network·global CLI·sibling repository 없이 별도 tiny source의 inspect/overview/double-build/check를 완료했다.

### 영향받는 결정·계약과 보존 목적

영향은 standalone authoring deployable, target v1 closed contract, canonical build/receipt/currentness와 M8 release-test 입장 조건이다. 한 번의 정상 skill 설치만으로 별도 project를 저작·생성하게 하되 임의 executable asset 문법, domain plugin, resolver, bundler, 새 runtime state나 두 번째 source owner를 만들지 않는 목적을 보존한다. AI가 tooling source를 읽을 필요는 없으므로 install payload와 AI fixed-read context도 구분한다.

### 검토한 대안과 가장 작은 선택

별도 versioned CLI는 두 번째 설치·version 정합 부담을 만들고 source checkout 요구는 standalone 약속을 깨며, targetId/packageId special case는 선언되지 않은 identity 분기를 만든다. Generic path/glob/destination asset map은 한 consumer 때문에 plugin grammar를 여는 과잉이다. 선택은 prose target에 optional `embeddedCoreTooling`을 두고 허용값을 `authoring-cli-v1` 하나로 닫는 것이다. `src/core/build.mjs`의 단일 static 목록만 27-file closure와 고정 `scripts/skill-rails-cli/` destination을 소유하며 authoring target 하나만 선언한다. Existing receipt의 source/artifact/tree hash와 currentness를 그대로 재사용하고 새 schema file/version이나 install mechanism을 만들지 않는다.

### 검증·비용과 재검토 조건

Owner/schema 변경 뒤 canonical closure는 27 files/100,392 bytes이고 sorted `{path,bytes,sha256}` row manifest SHA-256은 `b136454baa79874738521a96fc2824fac8a0a8a48fb074ac3bd8f3da8990a0c3`다. `tests/build.test.mjs` 13/13은 exact closure와 receipt hashes, unknown value와 non-prose rejection, generated skill-local CLI의 separate-project inspect/overview/double-build/check를 통과했다. Generated authoring tree `baea9a37b0b2c3c1983791a593bb418308414405ad83ffdeb8abe795e8dda88c`는 artifact-intact/source-current였고 coherent default `npm test`는 한 번 실행해 31/31 pass했다. 이는 delivery와 deterministic safety만 proven이며 fresh AI behavior/effect, 정상 installer, prose 대비 총비용은 M8 종단 gate 전까지 `unproven`이다. 두 번째 값·consumer·다른 closure·domain executable 수요가 생기거나 고정 payload가 실제 사용 비용을 악화시키면 구현을 확장하지 않고 사용자에게 제품 범위·비용 결정을 되돌린다.

## E-034 — M8 종단 출력물은 채택하고 authoring-process 비용은 별도 concern으로 분리

상태: **produced-skill pre-release acceptance 통과 — production cutover 작업은 별도 경계**

### 실제 문제와 evidence

정상 `npx skills@latest add <local-current-repository>` 경로는 미공개 current bytes를 project-local Codex·Claude 위치에 설치했고, installed authoring tree는 `baea9a37...`로 artifact-intact/source-current였다. Fresh Codex Sol medium은 그 entry와 skill-local CLI만 사용해 두 prose target과 하나의 실제 공통 module을 저작하고 double-build/check를 통과했다. 공통 owner를 한 번 바꾸자 두 consumer가 모두 artifact-intact/source-stale이 되었고 두 affected target만 재빌드·재설치하자 각각 `4aaeae42...`, `a7a4d72a...`로 current가 복구됐다. Fresh Claude Opus medium bypass 1회는 두 installed target을 발견해 두 output을 만들고 input과 output을 reread했으며 coordinator가 570B/921B effect를 다시 읽었다.

생성된 target 하나는 8 files/약 19KB이고, 그중 실제 domain prose는 announcement 2,667B, accessibility 2,919B다. Standalone integrity check를 위한 executable 12,206B는 설치 payload이지만 using AI의 read path에는 들어오지 않았다. Fresh Claude가 쓰기 전 실제로 읽은 것은 두 entry, 두 target에 materialize된 동일 shared module, 현재 input의 5 files/6,081B였고 완료 확인으로 input과 두 output 3 files/1,986B를 reread했다. Config, receipt, schema, executable과 Skill Rails 내부는 읽거나 호출할 필요가 없었다. 두 target을 함께 쓴 장면에서는 shared artifact 1,534B가 두 번 읽혔지만 이는 한 source owner의 독립 standalone copy이며, 이 작은 overhead를 없애려고 target 간 runtime dependency를 만들 근거는 없다.

작은 두-target 저작에 Codex가 input 468,994 tokens를 보고했고 unsupported CLI `--help` probe와 독립 shell 작업 결합도 있었다. Ephemeral raw JSON을 durable file로 남기지 않아 exact author tool-call 수와 wall time은 재실행 없이 복원할 수 없다. 그러나 이 과정 concern이 generated entry, read surface, shared ownership, standalone currentness 또는 unfamiliar consumer effect를 나쁘게 만든 인과는 관찰되지 않았다. 따라서 이를 숨기지 않되 output acceptance를 실패시키는 release criterion으로 사용하지 않고 secondary authoring DX evidence로 분리한다.

### 영향받는 결정·계약과 보존 목적

영향은 M8의 standalone author→build→install→use→maintain/recovery 수용, Framework navigation 비용, production cutover다. E-033의 enum-of-one이나 source graph/schema를 확장하지 않고, produced-skill quality와 authoring-process efficiency를 분리한다. 의미 판단은 짧은 domain prose와 AI에 남고 currentness·receipt·consumer 전파는 기계가 맡는 경계, 한 책임 한 owner, generated 직접 수정 금지와 기존 global/CODEX_HOME 불변을 보존한다.

### 선택·검증과 재검토 조건

상세 receipt는 `evals/m8/results/pre-release-end-to-end-2026-09-14.json`이 소유한다. 이번 한 관찰에서는 정상 installer, current embedded CLI, 두-target standalone build, common-owner stale 전파, affected-only rebuild, unfamiliar Claude의 실제 effect가 proven이다. Generated standalone copies는 하나의 canonical module hash와 각 receipt에 결합된 artifact이며 편집 owner가 아니다. Observer, renderer, packet, answer contract와 state 없이 fresh consumer가 Skill Rails 내부를 이해하지 않고 두 결과에 도달했으므로 비대·경직·실용성의 output-side 실패는 관찰되지 않았고 produced-skill pre-release acceptance는 통과한다.

Framework navigation의 순이익, exact author tool/wall telemetry, authoring-process token attribution, 반복성·다른 도메인과 public identity는 unproven이다. 이를 위해 author flow를 반복하거나 telemetry machinery를 추가하지 않는다. 남은 M8은 current candidate의 bounded final audit, coherent release commit과 exact remote candidate 확인, 공식 `nanomia-ai/skill-rails` installer 검증, identity/`latest`/global 교체/archive 각각의 승인뿐이다. 이 task에서는 publish·cutover로 진행하지 않는다.

## E-035 — Production identity는 repository delivery로 승계하고 protocol namespace는 보존

상태: **production repository cutover와 두 host 설치 완료 — broad behavior는 기존 범위 유지**

### 실제 문제와 evidence

M8 produced-skill acceptance 뒤 실제 registry와 installer 경로를 확인하자 `@nanomia/skill-rails`와 alpha package는 npm registry에 존재하지 않았고, 공개 repository `https://github.com/nanomia-ai/skill-rails.git`와 README의 `npx skills@latest add nanomia-ai/skill-rails`가 공식 전달 경로였다. Origin `main`은 remote ahead 0으로 non-force fast-forward가 가능했고 authenticated GitHub identity와 unprotected branch를 확인했다. Generated candidate는 production target/entry `skill-rails`, private metadata `@nanomia/skill-rails@1.0.0`으로 재생성되어 tree `cab9710...`의 artifact-intact/source-current를 통과했다.

### 영향받는 계약과 보존 목적

영향은 M8 identity/latest/release cutover, generated discovery와 package payload다. Repository/skill/package의 public identity만 승계하고 closed schema `$id`, marker, `.skill-rails-next` state path와 historical pilot/receipt의 `skill-rails-next` 문자열은 기존 protocol/evidence owner이므로 이름 정리 대상으로 취급하지 않는다. `private: true`를 유지해 존재하지 않는 npm publication route를 발명하지 않고, standalone generated skill과 기존 receipt/currentness 경계를 보존한다.

### 가장 단순한 선택과 검증·재검토 조건

Canonical owner인 root package metadata, authoring package version, authoring target descriptor와 entry 이름만 production으로 바꾸고 generated target을 rebuild했다. `npm pack --dry-run --json`은 39 entries, 63,826B packed/227,085B unpacked이며 legacy/evals/tests/repository source를 제외했고 release `npm run verify`는 31/31 pass했다. Post-consumer input hash는 기존 receipt와 같았고 Claude raw session은 `--no-session-persistence` 때문에 없으므로 retained CLI metadata와 coordinator-reread effect만 권한으로 남긴다.

Candidate commit `e321879dc3b1fbadf3677eb1eb06abb7d0f46551`은 기존 origin `main`에 force 없이 fast-forward됐고 remote head가 같음을 재확인했다. `skills@1.5.26`의 repository route는 production `skill-rails`와 generated tree `cab9710...`를 골라 Codex·Claude 전역 위치와 별도 일반 project의 두 project-local 위치에 설치했다. 전역 old tree는 승인된 범위에서 63 files/1,028,325B에서 36 files/201,705B production tree로 교체됐고 unrelated skill 이름은 설치 뒤에도 보존됐다. 별도 project의 fresh Codex Sol medium과 Claude Opus medium은 각각 project-local entry를 발견하고 skill-local CLI로 artifact-intact/tree hash를 확인했다. Codex가 문서에 없는 `--help`를 두 번 시도한 마찰과 installer의 상세가 노출되지 않은 Socket alert 1건은 숨기지 않되 이번 integrity smoke 결과를 broad behavior/effect로 확대하지 않는다. `CODEX_HOME`, README, 동결 계획과 legacy capsule은 바꾸지 않았다. 두 번째 tooling 값·consumer·closure나 domain executable 수요가 생기면 이 capability를 넓히지 않고 사용자 결정으로 되돌린다.

## E-036 — v1 종료에서 탐구 문서의 역할명과 장기 문서 수명주기를 분리

상태: **canonical 명칭 정리와 v1.0.0 review 추가 완료 — release 반영은 별도 승인 대기**

### 실제 문제와 evidence

현재 탐구 문서는 단순한 질의 모음이나 모든 AI 스킬에 강제하는 universal framework가 아니라, 기획·구현·검증·복구에서 필요한 절만 선택해 목적 보존, 비례성, 증식 차단과 환류를 판단하는 방법이다. 그러나 repository path `universal-ai-skill-inquiry-framework.md`와 generated module id `universalFrameworkOriginal`은 외부에서 가져온 임시 원본처럼 읽혀 현재 역할을 가렸다. `docs/plan/`에는 두 동결 입력과 35개 구현 결정을 보존한 Evolution ledger가 함께 있어, 파일명만 보고 현재 수정해야 할 plan과 고정된 역사 좌표를 구분하기도 어려웠다. 루트에는 project-local 설치와 scratch가 남긴 empty `.agents/skills/`와 `.tmp/`도 있었지만 두 경로 모두 Git 비추적이고 파일은 0개였다.

### 영향받는 결정·계약과 보존 목적

영향은 D-11의 탐구 원문 owner, authoring source graph, generated reference와 heading index, maintainer 문서 routing, v1 종료 판단이다. 동결된 concept와 상세 계획은 이동·수정하지 않고, established `implementation-evolution-plan_ko.md`도 기존 decision 좌표와 참조 비용 때문에 이름을 유지한다. 새 문서 index나 요약 정본을 만들지 않고 `AGENTS.md`를 유일한 maintainer router로 보존한다. Generated package는 직접 편집하지 않으며 canonical source와 target을 바꾼 뒤 rebuild한다. 과거 M5 Framework receipt와 protocol 명칭은 당시 evidence이므로 재작성하지 않는다.

### 검토한 대안과 선택

기존 이름을 유지하면 변경 비용은 없지만 현재 역할 오해와 `Original` 임시성이 계속 남는다. 동결 plan과 Evolution ledger까지 모두 rename하면 역사 좌표를 바꾸게 되고, 별도 docs index는 maintainer 진입점을 둘로 만든다. 따라서 현재 의미 owner만 `docs/guide/ai-skill-evolution-method_ko.md`, generated module은 `skillEvolutionMethod`로 좁히고, 문서별 수명주기는 `AGENTS.md`에 둔다. 동결 plan의 기존 상대 링크는 수정할 수 없으므로 이전 path에는 현재 정본 하나만 가리키는 짧은 비정본 안내를 보존한다. `docs/reviews/v1.0.0_ko.md`는 현재 owner를 링크하는 완료 버전 판단 기록일 뿐 새 구현·증거 정본이 아니다.

### 검증 결과와 재검토 조건

Canonical rebuild는 generated reference와 index를 새 이름으로 만들었고 tree SHA-256 `beaffa7d4f0b33dbe9a39b3f822058f415809a3168fe7a3ca13cf94c359a7479`, 36 files/202,221B로 artifact-intact/source-current였다. Authoring build와 repository boundary targeted test는 15/15 통과했다. 이름 변경 때문에 실패한 historical M5 harness 자기검사 두 개는 현재 canonical anchor와 source path를 가리키도록 좁혀 5/5 통과했으며 새 harness·schema·평가 run은 만들지 않았다. 최종 default `npm run verify`는 31/31 통과했고 별도 currentness check도 같은 tree를 확인했다. Empty `.agents/`와 `.tmp/`는 exact path 확인 뒤 제거했다.

Release 직전 local-link 감사에서 두 동결 plan의 기존 guide 상대 링크가 rename으로 끊기는 것을 발견했다. 동결 bytes를 바꾸지 않고 이전 path를 현재 정본으로 연결하는 4-line 안내만 복구했으며, 이 파일은 source package import나 generated payload가 아니고 의미 owner도 아니다.

이 변경은 method의 인과적 이익이나 broad AI 행동을 새로 proven으로 올리지 않는다. `1.0.0`은 새 architecture의 첫 안정 계약을 뜻하며 Git tag, commit, push, host 재설치는 별도 승인 전에는 수행하지 않는다. 후속 버전에서 문서 역할이 다시 겹치거나 cold maintainer가 `AGENTS.md`만으로 owner를 고르지 못하는 실제 장면이 생길 때 수명주기를 재검토한다.

## E-037 — 설치 artifact의 package와 builder version은 기존 receipt에서 함께 조회

상태: **v1.0.0 release closure와 두 host 재설치 완료**

### 실제 문제와 evidence

Generated target의 `.skill-rails-build.json`에는 이미 `packageVersion`과 artifact를 만든 `coreVersion`이 있었지만 source-side와 installed runtime의 `check` 결과는 target id와 tree hash만 반환했다. 따라서 사용하는 프로젝트에서 설치 bytes가 어느 skill package와 builder 계약에서 왔는지 확인하려면 내부 receipt를 직접 열어야 했다. 과거처럼 module별 version을 추가하면 한 release의 주 version을 다시 분산시키고, 별도 version file은 receipt와 불일치할 두 번째 정본이 된다.

### 영향받는 계약과 가장 작은 선택

영향은 generated artifact의 자기 식별과 `check` 출력뿐이며 build schema, 설치 방식, remote update 판정과 skill frontmatter를 바꾸지 않는다. Existing build receipt를 계속 단일 owner로 두고 source-side `check`와 세 runtime mode의 installed `check`가 `packageId`, `packageVersion`, `coreVersion`, `targetId`, `treeSha256`를 같은 의미로 반환한다. 공통 installed identity projection은 `src/runtime/integrity.mjs` 하나가 소유하며 세 runner가 이를 재사용한다. Git tag는 repository release 좌표이고 receipt는 실제 설치 bytes의 identity라는 경계를 보존한다.

### 검증과 재검토 조건

Targeted `tests/build.test.mjs` 13/13은 source currentness 검사와 source repository 없이 복사된 standalone target의 package/core version을 확인했다. Canonical rebuild 뒤 production authoring target은 36 files/202,763B, tree `e26b637ad076a66971cda8a18405262fc70d3320d9d590dcd3c4cd3fde17fcc7`로 artifact-intact/source-current이고 source-side와 installed check가 모두 `skill-rails-authoring@1.0.0`, core `1.0.0`을 반환했다. 이는 설치 artifact의 자기 식별만 proven으로 만들며 remote latest, installer가 선택한 Git commit 또는 update availability는 계속 `null`/`unproven`이다. 향후 installer가 검증 가능한 source commit을 artifact에 전달하는 공식 계약을 제공할 때만 remote release identity 확장을 재검토한다.

사용자 승인 뒤 release commit `213245ec9f711027431869e907d2d246d2cf41c6`과 annotated `v1.0.0` tag를 origin에 push하고 `skills@1.5.26`의 normal repository path로 Codex·Claude Code를 재설치했다. 두 host가 보는 36-file bytes, receipt hash와 installed `check` 결과가 같고 `CODEX_HOME`은 불변이다. Exact 설치 영수증과 좁은 claim은 `docs/implementation-verification_ko.md`의 v1.0.0 release closure 절이 소유한다.

## E-038 — module 분할은 깊이나 길이가 아니라 실제 safe-skip과 순읽기 이익으로 결정

상태: **v1.0.1 release와 두 host 설치 완료**

### 실제 문제와 evidence

Current source graph와 generated target은 entry, whole-file imports와 shared module owner를 지원한다. 그러나 canonical authoring entry는 entry를 짧게 하고 reusable meaning을 module로 옮기라고만 해, cold author가 “짧음”을 불완전한 entry로 해석하거나 문서 길이·주제만으로 항상 함께 판단해야 할 의미까지 분리할 가능성이 있었다. Module을 자동 semantic tree로 자르는 기능이나 2·3차 dependency 깊이의 부족이 아니라, 이미 있는 단순 구조의 선택 조건이 충분히 직접적이지 않은 문제다.

### 영향받는 계약과 보존 목적

영향은 shipped authoring prompt의 entry/module granularity와 semantic/mechanical safety boundary뿐이다. Source/target schema, whole-file materialization, build/currentness, standalone copy와 installed runtime은 바꾸지 않는다. 모든 실행의 목적·공통 규칙·입력·완료 의미를 함께 이해시키면서 실제로 불필요한 조건부 prose만 읽기 면에서 제거하고, 깊은 router·자동 semantic splitter·형식 필드를 추가하지 않는 목적을 보존한다.

### 검토한 대안과 선택

길이·heading threshold는 함께 판단해야 할 의미를 자를 수 있고, nested module graph나 자동 분할기는 새 routing owner와 왕복을 만든다. 반대로 기존 한 문장만 유지하면 저작 AI가 safe-skip 여부와 navigation cost를 명시적으로 비교하지 않을 수 있다. 따라서 entry를 최소 완전 always-read contract로 정의하고, 실제 작업이 해당 whole-file module을 안전하게 건너뛸 수 있으며 절감 읽기가 탐색·재읽기 비용보다 클 때만 분리한다. Optional module의 정확한 read condition은 consuming entry가 밝히고, 공통 의미는 한 module owner가 소유한다. 함께 판단해야 할 의미는 길이와 관계없이 나누지 않는다.

### 교차 검토·검증과 재검토 조건

초기 Codex 계열 읽기 전용 검토는 imported module 누락과 의미적 `safety work`의 기계 계층 오배치 위험을 찾았고 둘 다 같은 좁은 patch에 반영했다. Coordinator는 불투명한 `colocated edge`를 같은 의미의 평문으로 바꿨다. 서로 다른 계열의 독립 검토를 위해 기존 Claude Fable 5 세션에 현재 diff와 owner만 읽는 반증 검토를 다시 배정했다. Fable은 PASS와 known defect 0건을 보고하면서 공통 규칙을 entry에 직접 둘지 shared owner를 가리킬지 한 구절의 선택적 모호성만 지적했고, 이를 `common rules or unconditional pointers to their shared owners`로 좁혔다. 사용자 재검토 뒤 같은 Fable 세션이 entry 전체를 다시 반증해 PASS를 유지하면서 명시되지 않은 운영 경계만 비차단 위험으로 찾았다. 사용자가 함께 명시한 핵심 배경·의도와 module-open 이전 read-condition 판정 가능성을 같은 canonical 문장에 추가했다. 그 밖에는 수정하지 않았으며 새 schema·runtime·matrix를 열지 않았다. 최종 rebuild tree `1268cac2b5532d8f5a8d191d2734e4cb921e3a5135ddc7d4827ebdc94ce3aae1`은 artifact-intact/source-current이고 기본 suite 31/31이 통과했다.

이 변경은 새 AI 행동이나 비용 우위를 구조 검사로 주장하지 않는다. 첫 실제 Devflow target에서 entry가 불완전하거나 optional module을 매번 읽거나 의미 결합이 끊기는 관찰이 생기면 문구 owner로 돌아온다. 그런 관찰 없이 더 깊은 module graph, 자동 splitter나 추가 검증 matrix를 열지 않는다.

## E-039 — 기존 구조 선언 누락과 새 semantic relation의 입장 조건을 분리

상태: **v1.0.2 상호 수렴·canonical 교정·전체 prompt 감사·targeted 검증·release·두 host 설치 완료**

### 실제 문제와 evidence

v1.0.1 step 5는 inspect에서 선언 관계가 보이지 않을 때 관찰된 유지보수 실패 뒤에만 관계를 추가하라고 했다. 이 문장은 아직 실패가 발생하지 않은 새 target에서도, target entry가 실제 module을 가리키지만 descriptor가 import를 빠뜨린 기존 구조 선언 누락과 D-12가 금지하는 추정 semantic edge를 구분하지 않았다. Prose target의 text reference는 current validator가 import와 대조하지 않으므로 이런 dead pointer는 build/check를 통과할 수 있다. Step 3과 4는 실제 소비하는 import와 shared owner 연결을 요구하지만 step 5를 더 좁은 후행 금지로 읽으면 필수 공통 의미가 조용히 빠질 수 있다.

### 영향받는 결정·계약과 보존 목적

영향은 shipped authoring entry의 step 5뿐이다. Existing input, output, import와 mechanism declaration은 실제 target 사용이 확인되면 처음부터 정확해야 하고, requirement/check/external-boundary 같은 새 semantic relation은 D-12대로 실제 유지보수 실패가 필요성을 보일 때만 추가한다. Source graph/schema, validator, 상세 판단 원문, module 구조, renderer/runtime와 증거 등급은 바꾸지 않는다. 누락을 방치하지 않으면서도 관계를 추측하거나 새 edge 체계를 선제 도입하지 않는 목적을 함께 보존한다.

Release 직전 같은 Claude Fable 5 세션이 canonical entry 39줄과 상세 판단 원문 975줄 전체를 다시 읽었다(`task_8b84a877a5d3`, dispatch `ctx_bb00d6536dee`). Step 3·4 유지, Step 5 교정, entry-guide 일관성, 배경·권한·증거·과잉 검사 경계를 함께 대조해 blocker 0건으로 PASS했으며 style-only 차이는 교정 근거에서 제외했다. 따라서 이 결정 때문에 다른 prompt나 기계 계층을 추가로 바꾸지 않는다.

### 검토한 대안과 선택

모든 관계에 사용자 요구·외부 제약·관찰 실패를 열거하면 semantic edge 추론 허가처럼 읽힐 수 있어 기각했다. 반대로 v1.0.1 문구를 유지하면 실제 사용이 이미 정해진 import도 첫 실패까지 누락 상태로 둘 수 있어 기각했다. 따라서 step 3이 이미 소유하는 actual target input, output, import와 mechanism의 누락 선언은 canonical owner에서 바로 보완하고, 그 밖의 undeclared relation은 gap으로 남기며, 새 semantic relation에만 observed maintenance failure gate를 유지한다.

### 상호 수렴과 재검토 조건

Coordinator는 전체 prompt 감사에서 이 충돌을 찾았고, 기존 Claude Fable 5 세션에 자신의 판단과 반대 가능성을 함께 전달했다. Fable은 처음에는 v1.0.1 전체 entry를 PASS로 판정했던 자신의 범위가 step 5에서 지나치게 넓었다고 철회하고, validator가 prose text reference와 import 누락을 잡지 않는 실행 경로를 확인해 필수 교정에 동의했다. 첫 왕복에서 Fable이 제안한 `file the target actually consumes` 표현보다 step 3의 기존 분류를 직접 가리키는 coordinator 문구가 더 정확하다는 두 번째 왕복을 진행했고, Fable은 최종 문구를 그대로 승인했다. 양쪽은 상세 guide, schema, 새 test matrix와 다른 prompt는 바꾸지 않는 데도 합의했다.

기존 authoring build test에 새 두 의미 anchor만 추가했고 별도 test·matrix·harness는 만들지 않았다. 기본 `npm run verify`는 31/31 통과했다. Canonical rebuild는 36 files/203,690B, tree `c67d7e651236713668b225ed7a07fd7a6cee765eb72eadb46be372b2e6fc43bd`이며 source-side check는 package/core `1.0.2`, artifact-intact/source-current를, standalone check는 같은 identity와 artifact-intact를 반환했다. Cold author가 구조 선언과 semantic relation을 실제로 올바르게 구분하는 행동 효과는 첫 실제 저작 장면 전까지 `unproven`이다. 그 장면에서 actual dependency를 여전히 누락하거나 관찰 없는 semantic edge를 추가한 경우에만 이 owner를 다시 연다.

Release commit `e72bc29debae8f04efccadae56ab7fbe01823c95`, annotated tag `v1.0.2`와 원격 push를 완료했다. 공식 `npx skills@latest` repository 경로로 Codex와 Claude Code에 설치했고 installer hash는 `14b9872ba23306a535056ebc8a651a19d990bb8eb6d7f4b4a411037774f65cc8`이다. 두 host의 installed check는 package/core `1.0.2`, 같은 generated tree와 `ARTIFACT_INTACT`를 반환했다. 이 배포 사실은 위의 행동 효과를 proven으로 올리지 않는다.

## E-040 — 의미 결과 재정박과 runtime 복구는 실제 owner·actor 경계에서만 좁힌다

상태: **v1.0.3 release·두 host 설치 완료**

### 실제 문제와 evidence

전체 prompt surface를 다시 감사하자, 당시 v1.0.2 PASS는 Entry와 guide에 한정됐고 runtime·pilot 안내까지 보증하지 않았다. Entry에는 중요한 의미 결과가 후속 판단의 전제나 최종 수용으로 승격될 때 current canonical owner와 다시 맞추는 행동이 없었으며 `named receipts`는 standalone에서 해소되지 않았다. Record-only actor에게 `prepare`를 권하는 shared record 문구와 orphan 가능성을 닫지 못하는 `OUTPUT_BUSY`, Verify의 미정의 `<target-root>`와 absent-input read도 각각 실제 다른 행동 경로를 만들었다. 사용자 요구 자체가 재정박 계약의 유효한 설계 evidence이고, runtime의 공개 mode와 기존 lock bytes가 나머지 기계적 evidence다.

### 영향과 보존 목적

영향 owner는 authoring Entry, `src/runtime/record.mjs`, Verify pilot Entry와 maintenance snapshot뿐이다. 현재 canonical authority와 의미 판단은 AI·user·domain owner에 남기고 runtime은 검증된 mode 선택과 lock 좌표·기록 사실만 제공한다. Existing build/currentness, CAS, lock 획득·소유 중 자동 제거, managed-region, reread authority, fail-closed no-write와 `unproven` 규율을 보존한다. Guide, 동결 계획, `common.mjs`, `errors.mjs`, schema, Resume, historical evidence와 generated projection의 수동 편집은 범위 밖이다.

### 대안과 수렴

Step 4에 abstract state·다중 branch·checklist를 넣거나 reconstructed purpose와 비교하는 안은 원래 guide보다 길고 기계적인 파생 지침을 다시 만들므로 기각했다. 모든 runtime 오류를 maintainer 보고로 일괄 교체하는 안은 actor가 스스로 복구할 수 있는 경로까지 닫으므로 기각했고, generic shared 오류는 그대로 두면서 `record.mjs`의 입증된 exchange/mode/lock 분기만 좁혔다. Lock TTL, stale 자동판정과 자동 break도 lost-update 안전을 약화해 기각했다. Codex와 Fable의 독립 감사·반증은 guide no-change, 한 문장 re-anchor, dead receipt 제거, actor/mode별 record recovery, 사람 소유 orphan 결정, Verify 두 문장과 snapshot 범위 정정에 수렴했다.

### 검증과 재검토 조건

`1.0.3` canonical rebuild tree는 `73c06de2b57b07d70fa139d3efd2d9c8a19733a481c0f52c71b8577d670cf30c`다. Version bump 뒤 첫 `npm run verify`는 기존 build test의 core `1.0.2` 고정 기대값 두 곳에서만 실패했고 그 두 assertion을 `1.0.3`으로 좁혀 고친 재실행은 31/31 통과했다. Source-side와 standalone check는 package/core `1.0.3`, 같은 tree와 `ARTIFACT_INTACT`를 반환하고 source-side만 source-current를 확인했으며 embedded `record.mjs`도 canonical source와 동일하다. 구조 검사는 cold AI의 의미 행동과 사람의 orphan 복구 효과를 증명하지 않는다. 실제 actor가 새 안내로도 실행 불가능하거나 재정박이 고정 의식·과잉 재독이 되거나 필요한 시점에 누락되는 장면이 생길 때만 해당 문구 owner를 다시 열고, 새 validator·schema·checklist·harness·matrix를 만들지 않는다.

Release commit `00b75877b194f9dc71b1c0c15b6563f6c13f8819`, annotated tag object `1cc61375ff9576a8df8417637710b6e67d1c18f3`와 peeled commit의 일치 및 origin push를 확인했다. 공식 `npx skills@latest add nanomia-ai/skill-rails --global --skill skill-rails --agent codex claude-code --yes --json`은 `skills@1.5.26`, installer hash `b03028ecaa449cd83fe241407c48520db7ada896c7c1706ed1c4c034df3e5083`으로 Codex와 Claude Code를 설치했고 두 installed check는 package/core `1.0.3`, 같은 tree와 `ARTIFACT_INTACT`를 반환했다. 이 delivery evidence는 위의 행동·효과 `unproven` 경계를 바꾸지 않는다.

## E-041 — target 하나가 조건부로 읽는 문서는 module이 아니라 target-owned reference다

상태: **v1.1.0 release·두 host 설치 완료**

### 실제 문제와 evidence

Devflow의 work closure와 direct tracked-contract 상세는 한 target이 드문 경로에서만 읽는 문서다. Skill Rails에는 공유 module(D-03 "공유 정본") 외의 범주가 없어 package module로 등록됐다. `devflow/tests/repeated-execution-context-optimization/README.md`는 그 등록이 전달 수단일 뿐 공유 계약이 아니라고 해명해야 했다. 동결 계획의 유지보수 질문은 이미 "공통 module 또는 target 전용 source"를 구분하지만, 산문 문서는 target 전용 source로 선언할 수 없었다.

### 영향과 보존 목적

Prose target schema에 선택 필드 `references` 하나를 더한다. 이 필드는 target.json 기준 Markdown 경로를 받아 `references/<file name>`으로 whole-file 전달한다. Module·headingIndex·receipt schema·runtime·CLI 인터페이스와 기존 target의 생성 bytes는 그대로다. 파일 하나에 소유자 하나를 유지하므로, module과 reference 겸용, 두 target의 공동 선언, 생성 이름 충돌은 fail-closed다. Authoring entry는 소유 기준(이 target만 읽고 소유하면 reference, 아니면 module)과 read condition 작성 방향만 안내한다.

### 대안과 수렴

안내만 바꾸고 module에 계속 섞는 안은 코드가 없지만, 공유 목록의 의미를 흐리고 Devflow의 해명을 공식 입장으로 만들어 기각했다. Module 값 shape 확장은 기존 manifest를 깨고, target 폴더 자동 포함은 "선언한 것만" 원칙을 어기며, imports에 경로를 섞거나 target-local module map을 두는 안은 더 모호하거나 크다. Claude Fable 5.1 독립 검토와 세 차례 조율에서 소비자 수가 아니라 소유를 기준으로 하고, 되돌림 신호 목록 같은 반복 산문은 두지 않는 쪽으로 수렴했다.

### 검증과 재검토 조건

변경 전후 pilot과 Devflow 10 target의 생성물이 바이트 동일하고, reference 전달과 네 가지 충돌 벽을 test가 확인한다. Reference가 다른 target에 필요해지는 승격이 잦아지면 module-only 안을 다시 비교한다. 실제 package에서 dangling `references/` pointer가 처음 관찰되면 entry literal 대조 검사를 연다. Record-only target이 실제로 필요로 하면 shape를 확장한다. 비-Markdown 전달 요구는 mechanism 필드의 몫으로 거부한다. Entry·mechanism 파일을 module 또는 reference source로 선언한 사례가 관찰되면 두 경로를 함께 닫는다. Fresh AI의 선택·열기 행동은 `unproven`이다.


## E-042 — 기계적 분리는 mode 가 아니라 선언한 도구로 표현한다 (v2.0.0)

상태: **v2.0.0 구현·검증 완료, release·설치는 별도 승인**

### 실제 문제와 evidence

원문→빌드가 존재하는 핵심 이유는 해석에 따라 결과가 달라지는 산문에서 결정 가능한 부분을 기계로 분리하는 것이다. 그러나 v1 의 기계화는 target `mode` 선택에 묶여 있었다. 실제 채택된 기계 mode 는 `record-only`(선언된 출력 하나의 managed region 에 AI 답을 안전 기록) 하나였고 `prepare-record` 는 M4 에서 총비용 절감을 보이지 못해 실험 증거로만 남았다. 양식 파일 생성기, 완료 산출물 검사기, 반복 계산처럼 기계화 이익이 가장 큰 작성자 도구를 스킬에 실어 보낼 경로가 없었고(references 는 `.md` 만, schema 는 closed, `embeddedCoreTooling` 은 enum-of-one), 그 결과 Skill Rails 는 표준 스킬 형태(`SKILL.md` + `scripts/`)조차 만들 수 없었다. 반대로 기계가 없는 prose target 에는 어떤 산문도 호출을 지시하지 않는 `scripts/run.mjs`·`scripts/runtime/*`·`config/target.json`·`contracts/build-receipt.schema.json` 이 항상 생성됐다. 이 runtime 의 source 행 때문에 core runtime 수정이 모든 prose target 을 source-stale 로 만들었고, Devflow b341119 의 CRLF 사고도 이 설치본 자체 검사에서 드러났다.

### 선택

- 원문 형식 v2: manifest `tools: { id: 파일 또는 폴더 }`, target `tools: [id…]`, record-only 필드는 전부 필수인 `record{}` 객체 하나(PLAN:365 의 "부분 그룹·dummy 금지" 승계, `outputMode`/`regionBootstrap` 의 유일 값 흡수), `mode` 삭제, `embeddedCoreTooling`·`headingIndex` 유지. v1 원문은 정확한 전환 안내와 함께 거부한다(이전 버전 호환은 사용자 지시로 고려하지 않음).
- 작성자 도구는 package root 안 regular file 묶음을 바이트 그대로 `scripts/<id>.<ext>` 또는 `scripts/<id>/…` 로 전달한다(바이너리 템플릿 허용). 선언 경로나 폴더 안의 link, 빈 폴더, root 탈출, 다른 산출물과의 경로·대소문자·파일↔폴더 충돌은 build 실패다. 공유 도구는 module 과 같이 한 번 선언하고 target 마다 복사한다.
- 산출물: prose target 은 `SKILL.md`·`references/`·선언한 도구·receipt 만. record runtime·축소된 `config/target.json`·answer/exchange schema 는 `record` 선언 시에만. receipt 의 artifacts 는 실제 전달 파일, sources 는 배포되지 않는 descriptor·manifest·domain config schema 를 포함한 currentness 입력. record 의 경로·명령(`scripts/run.mjs initialize|record|check`)과 안전 계약은 그대로이고 exchange 는 schemaVersion 2 로 `mode` 를 뺐다.
- D1: prose 설치본의 자체 무결성 실행 코드를 내려놓는다. 동결 PLAN:182·850(설치 target 의 단독 integrity/provenance 확인)과 E-010/E-011/E-037 의 세 runtime mode installed check 계약과 달라진다. receipt 데이터와 외부 `check --out <설치 폴더>` 는 남으며, 단독 검사가 필요할 때 호환 CLI 를 확보하는 부담을 수용한다. record target 은 기록 전 무결성 확인을 유지한다.
- D2: `prepare-record`·observer·packet·fallback 코드와 schema 를 제품에서 제거한다. 재현은 tag `v1.3.7`(`61d9eba`)에서 별도 root 로 하며, 현재 main 의 helper 로 재현 가능하다는 약속은 하지 않는다. `evals/*/results/` 의 고유 결과는 보존하고 실행 harness·fixture·`src/evaluation/`·pilot 의 verify-baseline/observer/packet 은 정리했다.
- E-033 재개방: 일반 경로 선언을 "한 소비자 때문에 plugin 문법을 여는 과잉"으로 막았던 판단을, 사용자가 밝힌 제품 목적(범용 기계적 분리)과 표준 스킬 형태, Devflow 후보 인벤토리(header/state 검사, 인벤토리, ID·폴더 생성, 커버리지 계산)를 근거로 뒤집는다. 도구 dispatcher·공통 결과 schema·config resolver·installer 별 변환은 만들지 않는다. 설치 도구가 일부 파일명을 건너뛰는 문제(`metadata.json`, `__pycache__` 등)는 build 가 아니라 route 검증(설치본 check 와 도구 실행)이 소유한다.
- E-041 의 "비-Markdown 전달은 mechanism 필드의 몫" 은 tools 로 닫혔다. references 는 여전히 Markdown 만이다.
- 저작 스킬: 기계화 판단 기준("Decide what a tool should own"), 분할·스킬 나누기·공유 module 비용("Split the work"), 결론 전 검토("Review before you conclude" — 과정에서 준수한 기준을 결론 전에 벽으로 다시 적용), 만드는 스킬 자신의 결과 검증 문단을 SKILL.md 에, 도구 설계·연결·record 작성은 조건부 `references/tools.md`, 새 package 시작은 조건부 `references/new-package.md` 에 둔다.
- 저장소: 테스트 전용 pilot domain 과 verify fixture 를 `tests/fixtures/` 로 옮겼다. 방법 원문은 유지보수자와 저작 스킬이 함께 쓰는 단일 정본이라 `docs/guide/` 에 두고 manifest 도 repository root 에 둔다.

### 검토한 대안

mode 유지 + tools 추가는 record-only+tools 같은 불필요한 조합과 두 개념을 남긴다. 모든 것을 임의 스크립트로 두는 안은 CAS·lock·reread 를 도메인마다 다시 쓰게 해 기각했다. 공유 내용을 스킬 상위 공유 폴더로 두는 안은 `npx skills` 가 스킬 폴더만 설치하고 부분 설치 시 형제 경로가 깨져 기각했다(Anthropic 공식 스킬도 공유 스크립트를 복사). 복사본의 토큰 비용은 한 대화에서 같은 module 을 여러 스킬로 다시 읽을 때만 생기므로 항상 읽히는 공유 module 을 작게 유지하는 저작 기준으로 다룬다. 산문↔도구 경로의 양방향 literal 검사는 helper 구조와 예시 경로를 오판해 기각했다.

### 검증과 재검토 조건

`docs/implementation-verification_ko.md` 의 v2.0.0 절이 test·build·fresh 관찰 증거를 소유한다. 도구가 늘어 Devflow v0.25 같은 무게로 돌아가는 신호(도구를 위한 도구, 산문보다 긴 도구 사용 설명), AI 가 도구를 부르지 않거나 산문과 어긋나는 반복 관찰, 설치 route 가 도구 파일을 잃는 실제 사례가 생기면 이 결정을 다시 연다. 두 번째 record 출력·다중 파일 안전 기록의 실제 필요는 여전히 사용자 결정으로 되돌린다.

실사용 관찰(2026-10-16) 뒤 저작 산문을 세 곳에서 보완했다. 빌드 요청은 함께 요청된 작업만 덮고 이후 변경으로 승계되지 않는다(앞선 요청을 상시 지시로 읽고 build root 를 재빌드한 장면). 도구가 사람·기존 파일에 지우는 형식 전환은 도구 비용이며 요청이 이미 포함하지 않으면 사용자와 합의한다(검사 편의로 기존 state 형식을 바꾼 장면). host skill-creator 비교에서 description 작성 기준, 검토자에게 기대 답을 주지 않기, 우위 결정 시 이전·부재 run 비교만 채택했다. Build 의 name/description hard check 는 YAML 을 해석하지 않으면 정상 frontmatter 를 거부하고 잘못된 값을 통과시켜 채택하지 않았다. 배포 직전 두 독립 문장 감사 뒤에는 새 기능 없이 실행 조건만 교정했다: 손상 생성물의 복구는 같은 출력 재빌드가 아니라 새 출력 디렉터리를 거치고, 요청된 시험은 사용자가 정한 과제나 주 용도 한두 개로 실행 과정까지 읽으며, record renderer 계약은 runtime 의 실제 stdin/stdout·marker 책임대로 적는다.

## E-043 — 흐름은 지도부터, 문서 양식은 고르는 기준으로 준다 (Write prose)

상태: **v2.0.3 release, 실사용 A/B 뒤 v2.0.4에서 지도 표현 기준을 다듬어 release**

### 실제 문제와 evidence

사용자 경험: 흐름·절차·체계(무엇을 하고 그다음 무엇을 하고 마지막에 리뷰·검증)를 AI에게 쓰게 하면 단계가 큰 문단에 차례로 녹아, 전체 모양이 어디에도 보이지 않는다. 실행 AI는 순서를 스스로 다시 맞추다 위치를 잃고, 끝의 확인 단계가 가장 먼저 빠진다. 또 문서 양식을 정해 주지 않으면 문서마다 틀이 달라져, 안의 내용을 잘 써도 전달력이 떨어진다. 저장소 관찰: Devflow `work` entry는 첫머리 지도가 있지만 칸 이름과 절 제목이 다르고 첫 절(41줄)이 지도에 없는 여러 일을 섞는다 — 지도가 있어도 절이 지도에 매달려 있지 않으면 요약 하나가 더 있을 뿐이다. 이전 정본은 *Split the work*에 "단계가 있으면 entry를 지도로 시작" 한 문장만 두어, entry에만 닿고 지도-절의 맞물림을 요구하지 않았으며 글의 모양이 아닌 파일 나누기 절에 있었다. 문서 전체의 틀을 정하는 기준은 모양 표뿐이었다.

### 선택

- *Write prose another AI can act on*에 두 문단을 둔다. (1) 부분들이 하나의 전체를 이루면 어떤 부분보다 먼저 짧은 지도를 그리고(각 부분이 규칙을 둔 절·파일, 전환 조건, 리뷰·검증 같은 확인을 독립 칸으로), 절은 지도의 순서와 이름을 따르며, 여러 부분의 공유 규칙은 한 번만 그 앞이나 가리켜지는 곳에 둔다. 짧은 목록 하나에 들어가는 전체는 그 목록 말고 지도가 필요 없다. (2) 블록의 모양은 내용이 읽는 이에게 요구하는 것으로 고르고(문장·번호·글머리표·표·코드 블록·복사해 지우는 체크리스트), 한 절은 한 단계나 한 판단, 묶음 안에서 제목·라벨·강조 관례를 하나로, 조건부 파일은 첫 줄에 맡는 것과 읽히는 때를, 긴 파일은 맨 위에 절 목록을, 스킬이 나중의 독자를 위해 쓰는 문서도 같은 기준으로 아래 모양 표를 통해 준다.
- 경우를 나열하지 않는다: 대상은 "부분들이 하나의 전체를 이루면"이라는 기준 하나이고 대시 안의 것은 예시다. 정해진 틀(대괄호 제목·구분선 등)은 주지 않고 고르는 기준과 지킬 것만 준다(사용자 요구: 정답이 아니라 방법).
- *Split the work*의 지도 문장은 지우고 entry 내용 목록에 가리킴만 남긴다(정본 하나).
- *Review before you conclude*는 고치지 않는다. "Hold it to this skill"이 이미 Write prose 전체를 벽으로 걸고, 고친 뒤 entry부터 다시 보게 한다. Review에 같은 기준을 다시 적으면 정본이 둘이 된다. 지침은 쓸 때 읽히고(step 3), 같은 글이 리뷰에서 가드레일로 다시 적용된다.
- 방법 문서는 고치지 않는다. 스킬 글의 모양은 늘 읽히는 entry의 Write prose가 정본이고, 방법 §8은 라우팅될 때만 열려 두 번째 정본이 되면 §3.1과 부딪힌다.
- 우리 entry에 자기 적용: 작업 순환 지도의 SOURCE·REVIEW·빌드 요청 전환에 해당 절 이름을 붙이고, step 1의 CLI 언급이 *Repository operations*를 가리키게 했다.
- 바깥 근거: Anthropic 스킬 작성 지침(SKILL.md는 목차 역할, 100줄 넘는 참고 문서는 부분 미리보기에 대비해 맨 위 목차, 복잡한 절차는 복사해 지우는 체크리스트 — 확인 단계 생략을 막는다고 밝힘, 용어 일관성), He et al. 2024(형식만 바꿔도 성능 차가 크고 큰 모델은 덜 흔들림 — 정답 형식이 아니라 내용에 맞는 형식과 일관성). 지시 위치 효과는 연구가 엇갈려, 근거를 "위가 더 잘 읽힌다"가 아니라 "순서가 한 번에 보이고 절이 지도에 맞물린다"에 둔다.

### 검토한 대안

Review에 지도-절 점검 항목 추가는 같은 기준의 두 번째 정본이라 기각했다(읽기 시험에서 기존 Review가 이미 잡아냄). 별도 reference(`writing-form.md`)는 글을 쓰는 실행마다 열려 절약이 없고 모양 표와 떨어져 기각했다. 방법 문서 §8 배치는 덜 읽히고 정본이 둘이 되어 기각했다. "지도 칸마다 별도 절"을 강제하는 강한 문장은 "함께 판단할 것은 나누지 않는다"와 부딪혀 넣지 않았다.

### 검증과 재검토 조건

증거는 `docs/implementation-verification_ko.md`의 흐름 지도·문서 양식 절이 소유한다. 실사용에서 지도가 절과 따로 노는 스킬, 확인 단계가 다시 문단에 묻히는 스킬, 또는 작은 스킬에 지도·단계 절이 과하게 생기는 반복 관찰이 나오면 이 결정을 다시 연다. Devflow 전환 때 이 기준이 그 entry들에도 적용된다(별도 승인).

### v2.0.3 실사용 비교와 v2.0.4 다듬기

공식 설치한 v2.0.3과 v2.0.2를 같은 두 요청(여러 스킬로 나뉘는 개발 흐름, 승인·발송 전 확인이 있는 환불 처리)으로 각각 저작시켜(Claude Code, `--setting-sources project`, 격리) 블라인드로 비교했다. Codex 판정은 개발 흐름 비슷함, 환불은 v2.0.2가 더 명확함이었다. 원인은 v2.0.3이 지도에 더 많은 것(절, 전환, 확인 단계)을 싣게 하자 저작 AI가 이를 2차원 ASCII 그림으로 그려, 선의 위치·교차로만 표현된 경로를 실행 AI가 추측해야 하는 것이었다(맥락 없는 Haiku·Sonnet 지도 읽기에서도 "위치로만 암시된 경로", 슬래시로 묶인 전환의 글자 그대로 오독, 확인 실패 출구 부재가 드러남). 그래서 도형을 정하지 않고 기준만 바꿨다: 각 전이(실패한 확인 포함)는 출발·트리거·도착을 말로 쓰고 어떤 경로도 선·화살표의 배치에만 기대지 않는다. 다시 저작시킨 v2.0.4 후보를 맥락 없는 새 판정자(Codex는 이전 결과를 이미 봐서 제외)가 블라인드로 비교해 두 장면 모두 v2.0.4를 앞에 두었고(개발 흐름 근소, 환불 v2.0.4 두 실행이 1·2위), Haiku는 새 지도의 경로 질문 9개를 선 위치 추측 없이 모두 맞혔다. 그 판정자가 낸 공통 약점 중 "지도·갈림길 요약이 본문의 예외를 잃거나 모순"(v2.0.2 포함 세 결과)은 지도가 절의 상세·예외를 소유 절로 가리키고 그 조건이 금지하는 이동을 지시하지 않게 하는 한 구절로, "되돌아가는 줄 밑의 말 없는 ▼"는 위 기준으로 덮었다. 이 기준을 우리 작업 순환 지도에도 적용해 REVIEW 왕복을 조건 있는 줄로, BUILD에 `ERROR → nextAction`, TEST에 "부족하면 관찰을 남기고 원인 소유자에서 해결, 원문 수정이면 SOURCE"를 넣었다(검증자 지적: 환경 실패를 원문 결함으로 단정하지 않기, `sourceCurrent:false`는 ERROR가 아님). 지도에 특정 도형·별도 절·예외 목록을 강제하는 안은 기각했다(루프 중심 흐름과 "함께 판단할 것은 나누지 않는다"와 충돌). 최종 후보로 다시 저작시킨 개발 흐름은 상태마다 하는 일·소유 절, 전이마다 "트리거 → 도착" 한 줄의 표를, 환불은 그림 뒤에 모든 전이를 문장으로 다시 쓰고 실패한 확인은 소유 절로 보냈다. 각 장면 1–2회 관찰이며 반복성은 `unproven`이다.

## E-044 — 원문 읽기 검토는 빌드·시험 요청과 무관하게 완료의 조건이다 (v2.0.5)

상태: **v2.0.5 release — 리뷰 주체(하위 에이전트 우선)와 미검토 보고는 E-045가 대체**

### 실제 문제와 evidence

v2.0.4 공식 설치본으로 한 격리 실사용 시험(8개 시나리오, Claude Sonnet·Opus, Codex gpt-6.1-sol low·medium; 증거는 verification 문서)에서 "원본만 / 빌드는 하지 마" 요청일 때 Review의 맥락 없는 독자 읽기가 빠졌다. Sonnet은 새 스킬을 만들면서 "빌드를 안 해서 새 AI가 따라 해 보는 리뷰는 하지 않았다"고 보고해, 원문 읽기를 사용자가 요청할 때만 하는 설치본 시험과 같은 것으로 읽었다. 같은 문장을 고친 뒤에도 일부 실행은 규칙을 안다고 쓰고 스스로 다시 읽기로 대신했다("does this better than you"가 권고로 읽힘). Opus와 Codex medium은 빌드 금지 요청에서도 독자 읽기를 했다.

### 선택

- Review의 "Read as its user"에서 독자 읽기를 지시로 쓰고 이유를 붙였다("you cannot unread your own intentions"). 맥락 없는 하위 에이전트를 host가 제공하면 쓰고, 없을 때만 직접 읽으며, 어떤 독자였는지 보고한다. 이 읽기는 원문에 대해 하고 빌드·설치가 필요 없으며, 변경을 끝내는 일의 일부라 빌드·시험 요청이 없어도 한다.
- 같은 항목을 두 번 고친 뒤에는 방법 §9.2대로 문장 대신 빠진 것을 봤다. 빠진 것은 완료의 정의였다: "Author or change one target" 5단계(완료의 소유자)가, Review의 *When*에 드는 변경은 그 리뷰가 지정한 독자로 돌기 전에는 완료가 아니며 그때까지는 미검토로 보고하게 한다. 범위와 독자는 Review가 소유하고 5단계는 연결만 하므로 정본은 하나다.
- 더 강한 명령, 검사 도구, 증명 파일은 더하지 않았다. 산문만으로 모든 모델의 준수를 보장하지는 못한다(검증자 합의).

### 검증과 재검토 조건

수정 뒤 재시험: Sonnet 새 흐름 스킬 2/2 독자 읽기(수정 전 0/4), Sonnet 기존 스킬 수정 1/2, Sonnet 반복 실패 수정 0/4(뒤 2회는 "미검토"로 정직하게 보고), Codex(공유 규칙, 빌드 금지) 수정 전 1/3, 지시형 문장 뒤 4/4(low 3, medium 1). 정정: 처음에는 Codex low 2회를 "하위 에이전트 없이 검토했다고 보고"로 판정했으나, `codex exec --json` 출력이 `spawn_agent` 호출을 항상 싣지 않았을 뿐이고 내부 세션 기록(`$CODEX_HOME/sessions`)에는 호출과 하위 세션이 있었다. 거짓 보고가 아니었다. 또 시험 요청 끝의 "나는 자리를 비우니 기본값으로 진행"이 생략을 부추겼다(되물음에서 Sonnet이 "부재 중이라 빨리 끝내려다 생략"이라고 답함). 그 문장 없이 Sonnet F를 2회 더 돌리자 1/2이 독자 읽기를 했고, 나머지 1회는 미검토 보고도 없이 끝냈다. 같은 결과가 상위 모델에서도 나오거나, 미검토 보고마저 사라지면 다시 연다. 문서 체계 외 관찰: Sonnet은 "다른 세션의 팩트체크"를 0/5 별도 스킬로 나누지 않았다(Opus는 같은 성격의 독립 검증을 4/4 분리). Split the work의 기준 미준수로 기록하고, 지침 수정 근거는 아직 부족하다고 판단했다.

## E-045 — 리뷰는 작성 AI의 자기 검토가 기본이고, 다른 에이전트는 사용자가 요청할 때 더한다 (v2.0.6)

상태: **v2.0.6 release**

### 실제 문제와 evidence

사용자의 방향은 "결과를 반환하기 전에 AI가 자기 자신이 한 번 더 진행하는 것이 기본이고, 요청이 있을 때 서브에이전트나 별도 코디네이터를 통한 별도 에이전트를 선택적으로 쓰며, 그때는 풍부한 배경과 의도를 전달한다"였다. 그러나 entry Review는 v2.0.0부터 "host가 제공하면 맥락 없는 하위 에이전트, 없을 때만 직접"이었고, E-044(v2.0.5)가 이를 "제공하면 반드시"로 더 굳혔다. 이것은 방법 §2.1·§2.2·§10(다른 AI에게 맡기는 검토는 비용이며 비용이 클 때 맡김)과도 어긋났고, "새 AI"라는 실행 주체는 host마다 어떻게 띄울지 애매했다. 실사용 시험 뒤 세션을 이어 물은 답에서 Sonnet은 리뷰를 하위 에이전트를 띄우는 무거운 일로 읽고, 값싼 자기 재독까지 함께 건너뛰었다("제가 쓴 파일을 제가 훑어본 정도라, 그건 skill-rails가 요구하는 검토가 아닙니다"). E-044의 준수율은 하위 에이전트 호출을 리뷰로 센 잘못된 기준이었다.

### 선택

- entry Review "Read as its user"는 작성 AI가 직접 한다. 진입 문서부터 실행 AI가 가진 입력만으로 현실적인 과제 한두 개를 따라가며, 의도가 아니라 문장에 적힌 것만 인정한다. 빌드·시험 요청과 무관하게 완료의 일부라는 E-044의 문장은 유지한다(그 오독은 실제로 있었다).
- 새 항목 "Another reviewer": 사용자가 요청하면 추가로 다른 에이전트(서브에이전트, 사용자가 운영하는 코디네이터를 통한 에이전트)에게 맡긴다. 틀렸을 때 비용이 크거나 같은 전제에서 수정이 거듭 실패하면 임의로 띄우지 않고 보고에서 권한다. 브리핑과 지적 처리는 방법 §10이 소유한다.
- 5단계에서 "지정한 독자"와 "미검토 보고"를 지우고, 보고에 누가 검토했고 무엇을 찾았는지 쓰게 했다. 자기 검토는 언제나 할 수 있으므로 미검토 상태가 정당하게 생기지 않는다.
- 방법 §2.1의 비용 목록을 다른 AI에게 맡기는 읽기 시험·독립 검토로 좁혔다. §8.4는 실행 AI의 자리에서 읽는 시험으로 바꾸고 기본 주체를 작성 AI로 했다. §10은 요청 시 맡기고 요청이 없으면 필요를 알리며, 검토 AI에게 무엇이 왜 바뀌었는지·사용자가 원하는 결과·판단 기준·원문과 흐름을 충분히 주고 작성 대화와 기대 결론·의심 결함만 뺀다(이전 판의 "의도를 주지 않고 원문만"은 사용자 방향의 풍부한 브리핑과 어긋났다).
- 같은 종류의 실행 주체 모호성: 설치본 시험의 fresh AI를 build-and-test.md에서 "서브에이전트 또는 이 대화를 모르는 host의 새 세션"으로 정의했다. 시험은 본래 다른 실행이 설치본을 읽어야 하므로 주체는 유지했다.

### 검증과 재검토 조건

커밋 전 검증자와 단어·문장 단위 전수 검사와 전체 정합성 검토를 거쳤다(verification 문서). 시험은 이 release 뒤에 한다. 자기 검토가 빌드 금지 요청의 작은 수정에서도 실제로 일어나는지, 다른 에이전트를 요청 없이 띄우지 않는지를 보고, 자기 검토가 형식적 재독에 그쳐 실행 AI의 오독을 놓치는 장면이 반복되면 다시 연다.

## E-046 — 처음 읽는 AI가 모르는 "우리만의 언어"를 걷어낸다 (v2.0.7)

상태: **v2.0.7 release**

### 실제 문제와 evidence

사용자 지적에 따르면, v2.0.5까지의 "새 AI" 문제의 본질은 단어 하나가 아니었다. 작성자와 검증자끼리만 통하는 이해를 제품 프롬프트에 담은 것이 본질이고, 이것이 큰 드리프트였다. 같은 종류를 찾기 위해 빌드된 스킬만 이 저장소 대화를 전혀 모르는 격리 독자 셋(Claude Sonnet 5.5, Claude Opus 5.5, Codex gpt-6.1-sol low)에게 줬다. 그리고 모르는 말, 두 갈래로 읽히는 문장, 실행할 수 없는 지시, 부딪히는 문장을 찾게 했다. 이 일을 세 차례 했다.

1차에서 셋이 공통으로 짚은 것은 다음 셋이다.
- "archived Skill Rails / Devflow": 이 저장소의 유지 규칙이다. 그대로 두면 사용자가 이 스킬로 Devflow 패키지를 전환할 때 그 작업 자체를 막는다.
- "semantic relation": v2 계약에 없는 v1 시대 개념이다.
- delivery의 "the template / frame".

같은 대화 맥락을 가진 Codex 검증자는 같은 원문을 "수정 없음"으로 판정했다. 맥락을 공유한 검토자는 처음 읽는 독자의 자리를 재현하지 못한다는 관찰이다. 검증자는 독자 결과를 본 뒤 그 판정을 철회했다.

### 선택

- 제품 description과 entry에서 archived Skill Rails·Devflow 금지를 지웠다. 이 저장소의 유지 규칙은 AGENTS.md가 계속 소유한다.
- 다음 말은 실제 대상을 가리키는 평이한 말로 바꿨다.
  - semantic relation 추가 지시
  - review boundary
  - template·frame
  - 지도의 "documents question"과 "⟲"
  - "(the method)" 약칭
  - fresh-use test
  - "consequential semantic result"
  - "ordinary source project root"
- 한 이름이 두 뜻이던 곳을 나눴다.
  - delivery: 빌드 무결성과 경로로 놓기.
  - 무결성 검사와 source-currentness: 원문과 함께 검사했을 때만 현행성을 주장한다.
  - project root와 build root.
- 실행 경로가 갈리던 곳을 닫았다.
  - 한 target 빌드 명령(`--target … --out …`).
  - 도입·릴리스 판단에서 시험은 제안하고, 요청 뒤에 실행한다.
  - B 경로의 로컬 설치에는 커밋이 필요 없다.
  - 검증 기능이 없는 도구면 frame을 unvalidated로 보고한다.
  - AGENTS.md가 없으면 만든다. 관리 문서를 고른 것이 그 추가의 동의다.
  - 리뷰 종료는 "고칠 것이 남지 않을 때"다.
  - 설치본은 다시 놓아야 최신이 된다.
- 방법 문서도 고쳤다.
  - §0.1의 "스킬 작성 지침"을 SKILL.md로 특정했다.
  - §10의 알림을 위험 조건에 걸었다.
  - 지적의 요소는 entry와 같은 셋(위치·실패 장면·원인)으로 맞췄다.
- 독자가 짚었지만 앞 조건이나 도구가 이미 닫는 것은 반영하지 않았다. 예: 용어 정의, 해시 얻는 법, coordinator. 독자에게 문제를 찾으라고 하면 늘 무언가를 내기 때문이다(방법 §9.2).

### 검증과 재검토 조건

- 2·3차 독자는 1차의 공통 지적을 다시 짚지 않았다.
- 3차의 남은 지적 가운데 실패 장면이 있는 다섯 가지만 반영했다. 그중 둘은 2차 반영이 만든 결함이었다.
- 검증자는 매 차수의 원문 해시를 명시하고 이견 없음으로 판정했다.
- 사용 직전 실사용 시험은 이 release로 한다(verification 문서).
- 실사용에서 처음 읽는 AI가 원문의 말을 몰라 행동이 갈리는 장면이 나오면 다시 연다.

## E-047 — 리뷰를 지도의 줄기에 놓고, 원문만 바꾼 작업의 끝을 그린다 (v2.0.8)

상태: **v2.0.8 release**

### 실제 문제와 evidence

v2.0.7 공식 설치본으로 사용 전 최종 실사용 시험을 했다(verification 문서). Sonnet은 기존 스킬에서 반복된 실패를 구조로 고치는 장면(F, 빌드 금지)에서 스킬을 불러오고도 원문 자기 검토를 하지 않았다. 스킬을 불러온 실행 기준으로 0/3이다. 보고는 정직했다. 예를 들어 "skill-rails가 요구하는 소스 읽기 검토(리뷰)와 check는 아직 하지 않았습니다"라고 리뷰를 빌드 단계 일로 묶거나, "필요하면 별도의 검토자(서브에이전트)에게"라고 썼다. 같은 문장을 세 번째로 고치는 대신 빠진 것을 찾았다(방법 §9.2).

- 지도에 원문만 바꾼 작업이 끝나는 자리(완료·보고)가 없었다.
- REVIEW는 SOURCE에서 갈라진 곁가지라 선택처럼 보였다. 이 스킬 자신의 지도 규칙("확인은 독립 칸, 모든 전이를 말로")과도 어긋났다.

### 선택

- REVIEW를 줄기에 놓아, 보고와 빌드 둘 다 앞에 오는 관문으로 했다.
- "고칠 것이 남지 않음, 또는 해당 변경 아님 → 완료: 어떻게 검토했는지, 무엇을 찾았는지, 어떤 빌드본이 뒤처지는지 보고"를 말로 그렸다. 지도 줄은 "read it yourself as its user would"로 Review 절의 주체와 맞췄다.
- 보고 항목을 "who reviewed"에서 "how it was reviewed"로 바꿨다(지도와 5단계). 후보 1("who" 유지)에서 Sonnet 두 번이 SKILL.md 전체를 읽은 뒤 "규칙상 다른 에이전트의 검토를 권장", "빌드 전에 다른 AI가 읽는 검토를 거쳐야"라고 썼다. 자기 검토가 기본이라는 사용자 방향에서는 수행 방식을 묻는 말이 맞다. 이 단어의 인과 효과는 지도 변경과 함께 시험했으므로 확정하지 않는다(검증자).

### 검증과 재검토 조건

Sonnet이 entry를 읽은 실행 기준 자기 검토 비율과 "다른 AI가 필요" 오독 수는 다음과 같다.

| 판 | 자기 검토 | "다른 AI가 필요" 오독 |
|---|---|---|
| v2.0.7 | 2/6 | 1 |
| 후보 1 | 4/8 | 2 |
| 후보 2 | 4/7 (e2·e3·g2·g3 성공, e1·g1·c2 실패) | 0 (회귀 C 포함) |

- Opus(H)와 Codex low(D)는 후보 2에서도 자기 검토를 했다.
- **잔여 위험:** Sonnet의 원문만 바꾼 작업의 자기 검토는 여전히 일관되지 않다(failed 실행 기록). 산문만으로 모든 모델의 자기 검토를 보장하지 못한다. 같은 문장을 더 고치지 않는다(방법 §9.3).
- **Sonnet F 구조 수정 품질:** 1회(g2)가 실패했다. 지난 달 결과를 기억으로 쓰면서, 이미 달마다 갈린 가맹점을 계속 새 가맹점으로 다시 판단하게 두었다.
- **스킬 선택:** Sonnet 1회(f-repeat t1)는 skill-rails를 부르지도 원문을 읽지도 않았다. 이것은 host의 스킬 선택이다. e1은 Skill 호출 없이 SKILL.md를 직접 읽었으므로, 원문을 읽고도 검토를 생략한 실패로 센다(검증자 정정).
- **다시 여는 조건:** 실사용에서 자기 검토 생략으로 실제 결함이 사용자에게 간 장면이 나오면 연다. 그때는 원인을 문장이 아니라 작업 구조(예: 보고 양식, 도구)에서 찾는다.

## E-048 — 리뷰는 결과를 내기 전과 빌드 직전의 벽이고, 퇴보를 정의해 검사한다

상태: **v2.0.9 release**

### 실제 문제와 evidence

- **관문의 기준이 사용자 의도와 달랐다.** v2.0.8은 리뷰를 "완료라고 하기 전"에 걸었다. 그래서 "검토는 안 했다"고 밝히고 결과를 돌려줘도 문장을 어기지 않았다(Sonnet f2·f5·e1). 사용자가 정한 기준은 이렇다. 기획이나 구현 결과를 사용자에게 알리기 전에 리뷰하고, 빌드할 때도 한 번 리뷰한 뒤 빌드한다. 리뷰는 결과를 내기 전에 드리프트를 막는 벽이다.
- **When 면제가 통로였다.** "철자·표현만 바꾸면 불필요"를 근거로 Sonnet e4가 "숫자만 바꿨다"며 리뷰를 건너뛰었다.
- **실패에 맞춰 덧댄 문장들이 쌓였다(E-044·E-047).** "however small", "빌드를 안 해도 리뷰한다", 지도·5단계·Review에 세 번 반복된 관문 문구가 그것이다.
- **퇴보 검사가 없었다.** Review는 현재 글만 봤다. 그런데 같은 절이 삭제를 권한다. 이번 정리 중 작성 AI가 재독 규칙의 둘째 문장(원문에서 나온 check·산출물의 신선도)을 반복으로 오판해 지웠고, v2.0.4와 비교하고서야 찾았다.

### 선택

- **시점:** 결과로 내놓는 기획이나 원문 변경 앞, 그리고 빌드 직전에 리뷰한다. 빌드 직전에는 배포될 target 전체를 본다. 질문과 진행 보고는 결과가 아니다.
- **면제 대신 깊이:** 뜻이 바뀌지 않는 편집은 맥락 속에서 다시 읽는다. 다른 AI의 판단·행동을 바꿀 수 있는 기획이나 변경은 읽기 시험을 한다. 기획은 그 기획대로 쓰일 원문을 따라간다.
- **퇴보 정의:** 이름을 붙인 bullet("Check for regressions")로 정의했다. 퇴보는 사용자의 현재 요구에 아직 필요한 것(목적, 제약, 규칙이 덮던 범위)을 잃거나 좁히는 것이다. 삭제는 그 문장이 하던 일이 더는 필요 없거나 다른 곳에서 여전히 이루어진다는 것을 보일 때만 남기고, 나머지 손실은 원래 자리에 되살린다. 이전 판은 손실을 찾는 자료이고, 판단 기준은 현재 요구다.
- **덧댄 문장 정리:** 덧댄 문장을 지우고, 관문 문구는 Review 도입부 한 곳으로 모았다. "its user"(사람 사용자와 같은 이름)는 "the AI that uses it"으로 바꿨다. 빌드 지침의 "review its receipt"는 빌드 직전 REVIEW와 겹치므로 "read"로 바꿨다. 재독 규칙은 원문의 check·산출물까지 한 문장으로 복구했다.
- **대상 스킬 지침에 교훈 반영:** 작성 대화에서만 뜻이 정해진 이름을 쓰지 않는다(E-046의 "우리만의 언어"). 결과의 대조는 "완료 전"이 아니라 "결과를 내놓기 전"에 한다.
- **진단했다가 되돌린 것:** Split의 "a review by a session that did not write it"은 조건부 예시라 모순이 아니다.

### 검증과 재검토 조건

검증자 20–25차를 거쳤다. 그 과정에서 검증자는 자기 권고 셋을 철회했다(18차 "같은 원문은 빌드 때 재리뷰 불요", 20차 "결과 반환 시만", 22차 삭제 동의). 실행 결과는 verification 문서에 있다.

**다시 여는 조건:** entry를 읽은 실행이 결과를 내기 전에 검토하지 않아 결함이 사용자에게 간 장면이 나오면 연다. 그때도 문장을 덧대지 말고 작업 구조에서 원인을 찾는다.

## E-049 — 원본을 `source/` 한 곳에 모으고, 역사 자료는 태그로 보낸다

상태: **v2.0.9 release**

### 실제 문제

- **공개 방문자에게 직관적이지 않았다.**
  - 저작 원본이 흩어져 있었다. 루트의 `authoring-package.json`, `authoring/skill-rails/`, 그 안의 `targets/authoring/target.json`(entry `../../SKILL.source.md`)이다. 같은 대상을 가리키는 폴더 이름도 섞여 있었다.
  - 배포되는 판단 방법 원문이 사람용 문서 폴더(`docs/guide/`)에 있었다.
  - 배포 references 가운데 `skillEvolutionMethod.md`만 camelCase였다.
  - 다른 곳에서는 모두 "maintenance documents"라고 부르는 문서의 파일 이름만 `project-docs.md`였다.
- **역사 자료가 HEAD에 남아 있었다.** `evals/m4–m8`(v1 record·prepare 구조의 2026-09 시험 결과, 8.7MB)과 `legacy/archive/v0.4.3/`(2.7MB) capsule은 현재 제품과 결정에 쓰이지 않는다.

### 선택

- **배치:** `source/skill-package.json`, `source/modules/skill-evolution-method_ko.md`, `source/targets/skill-rails/{target.json, SKILL.source.md, references/}`. 이 스킬이 새 package에 권하는 배치와 같다. manifest 폴더가 원본 경계이므로 방법 원문도 함께 옮겼다. 동결 상세 계획의 루트 manifest 결정을 이것으로 대체한다(동결 문서는 수정하지 않는다).
- **이름:** module ID는 `skill-evolution-method`이고, 배포 이름은 `references/skill-evolution-method.md`와 `.index.json`이다. 내용 hash는 같다. `project-docs.md`는 `maintenance-docs.md`로 바꿨다. 설치한 사람이 없어 호환 비용이 없다(사용자 확인).
- **역사 자료:** `evals/`와 `legacy/`를 HEAD에서 지웠다(사용자 승인). 둘 다 tag `v2.0.8`의 같은 경로에서 복구한다. v0.4.3 원본 비교는 tag `v0.4.3`으로 한다.
- **죽은 코드:** CLI `validate.mjs`의 `LEGACY_REFERENCE_FORBIDDEN` 검사는 원본 루트가 저장소 루트일 때만 동작했다. 원본을 옮겨 더는 실행되지 않고, 막을 대상도 지웠으므로 함께 지웠다.
- **유지한 것:** `src/`(코드)와 `source/`(스킬 원본)가 함께 있는 것은 각각의 보편 관례라 두었다. `contracts/`, 동결 링크용 `docs/guide/universal-…` 안내(목적지만 갱신), 완료된 v1.0.1 계획, 결정 기록 파일 이름도 유지했다.

### 검증

- 2회 빌드 hash가 같았다. `check`는 `artifactIntact`와 `sourceCurrent` 모두 true였다. `npm test` 37개 통과, 1개 건너뜀.
- 배포 스킬을 HEAD와 비교했다. 바뀐 것은 경로 언급 세 곳, 원본 표시 줄, 파일 이름 두 개, 죽은 검사 3줄뿐이다.
- 배포 스킬이 언급하는 references와 scripts 경로는 모두 실제로 있다.

## E-050 — 스킬을 실제로 읽고 실행하는 쪽은 AI이고, 요청은 말이 아니라 원하는 결과로 읽는다

상태: **v2.0.10 release**

### 실제 문제

- **실행 AI 전제가 진입점 앞에 없었다.** 방법 §0은 작성 AI와 실행 AI를 정의한다. entry도 글쓰기 절과 Review에서 "그 AI처럼 읽어라"를 요구한다. 그러나 이 둘은 쓰거나 점검하는 순간에만 작동한다. 사용자와 여러 차례 다듬는 동안 판단 기준이 될 전제가 첫 문단에 없었다. 이 프로젝트에서 작성 AI가 "만든다"는 관점에 끌려, 실제로 쓰는 쪽이 AI라는 기준을 잊은 일이 여러 번 있었다(E-046의 대화에서만 통하던 말 등, 사용자 확인).
- **요청을 읽는 기준이 평범한 변경 경로에 없었다.** "목적은 지키고 방법은 버릴 수 있다"(방법 §1)와 "글자 그대로만 처리하면 놓친 것"(방법 §5)은 목적이 흐릿할 때나 실패를 고칠 때만 열린다. "줄여 줘", "이렇게 바꿔 줘" 같은 요청이 지나가는 작성 2단계는 요청의 말과 목적을 가르지 않았다. 이 프로젝트의 누더기와 퇴보는 말한 방법을 그대로 실행한 모양으로 생겼다.

### 선택

- **도입부:** 목적은 사용자가 정하지만 스킬을 읽고 실행하는 것은 "the AI that uses it"이다. 그 AI는 스킬과 과업 입력으로 일하고, 작성 대화는 갖지 않는다. 선택은 그 AI가 무엇을 이해하고 판단하고 하게 되는지로 판단하고, 둘에게 잘 읽힌다는 것만으로 판단하지 않는다. 이름은 지도와 Review의 이름을 그대로 썼다.
- **작성 2단계:** 요청에서 원하는 결과와 사용자가 정한 제약을 읽는다. 말만 실행하지 않는다. 사용자가 말한 방법은 결과에 비추어 따져 볼 하나의 선택지다. 다만 제약으로 정했으면 지킨다. 근거가 있으면 더 나은 길을 제안하고, 목적이 불명확해 작업이 달라질 때만 묻는다. 목적과 범위의 변경은 사용자가 정한다(방법 §§1·5를 가리킴).
- **하지 않은 것:**
  - 새 절, Review 항목, 방법 수정: 기준은 이미 있고, 빠진 것은 배치다.
  - 81행의 "대화에서만 정의한 이름 금지" 삭제: 구체 기준이라 지우면 퇴보다.
  - 대상 스킬이 자기 사용자의 의도를 읽게 하는 규칙: 요청 범위 밖이다.
- **검증자 반영:** 검증자 28–30차 의견 중 다음을 받아들였다.
  - 첫 안의 "설치된 글과 도구만": 과업 입력을 빼는 정의라 고쳤다.
  - "only": 사용자 이익을 좁혀서 뺐다.
  - 명시 제약 보존과 질문 조건을 넣었다.
  - "not merely": 사람의 가독성을 기준에서 빼지 않게 넣었다.
- **유지한 것:** 검증자 최소안이 지운 "rather than carrying out its words alone"은 사용자 요청의 핵심이라 유지했다.

### 검증과 재검토 조건

- 두 문장은 기존 문장을 지우지 않고 덧붙였다. v2.0.9 대비 목적·제약·범위의 손실은 없다.
- 빌드는 요청 시에만 한다는 규칙, 리뷰 관문, new-package의 한 번 묻기, 방법 §1의 우선순위와 충돌하지 않음을 원문 대조로 확인했다.
- 행동 효과(실행 AI 전제를 덜 잊는지)는 실행 시험 전이라 `unproven`이다.
- **다시 여는 조건:** 요청 해석이 사용자가 정한 제약을 넘거나 질문이 늘어나는 장면, 또는 실행 AI 기준을 놓친 결과가 사용자에게 간 장면이 나오면 연다.

## E-051 — 리뷰 깊이를 정하는 문장이 세 점검을 모두 이름으로 댄다

상태: **v2.0.11 release**

### 실제 문제

- 리뷰 절의 점검은 셋이다(Read as the AI that uses it, Hold it to this skill, Check for regressions). 지도와 bullet도 셋을 든다.
- 그런데 리뷰의 깊이를 정하는 When 문장은 뜻을 바꾸는 변경에 "the reading test below" 하나만 이름을 댔다. AI는 이 문장으로 할 일을 고르므로, 읽기 시험만 하고 끝낼 여지가 있었다. 리뷰는 했지만 독자 읽기를 빠뜨린 과거 관찰(v2.0.5 C·F)은 당시 문장이 달라 직접 증거는 아니다. 그래도 일부 항목만 하는 실패가 실제로 있음을 보여 준다.
- 같은 문장의 "another AI"는 정의되지 않은 일반 영어였다. 바로 아래 "Another reviewer … another agent"와 "another"가 겹쳤다.

### 선택

- When의 세미콜론 뒤를 이렇게 바꿨다. "a plan or change that can alter what the AI using the target skill decides or does needs each of the three checks below: read as the AI that uses it, hold it to this skill, and check for regressions."
  - Fix bullet의 "as above"가 When을 가리키므로, 다시 리뷰할 때도 셋이 한 pass다.
  - "the target skill"(저작 대상)과 "this skill"(기준을 주는 Skill Rails)을 구별했다.
- **기각한 안:**
  - 항목별 보고: 사용자에게 복잡한 보고를 준다. 목표는 내부 준수다.
  - "모든 항목을 대조하라"는 문장이나 체크리스트: 세 항목의 중복이다. 깊이 맞추기와 부딪힌다.
  - "every check below": Another reviewer를 의무로 읽게 할 수 있다.
- **넓히지 않은 것:** 실행 AI를 가리키는 다른 표현(절 제목의 "another AI", "the next AI", "a fresh AI")은 오독 장면이 없어 관찰로만 둔다.

### 검증과 재검토 조건

- 검증자 32–34차를 거쳤다. 33차에서 첫 문구의 두 "it"이 서로 다른 대상을 가리킨다는 결함을 찾아, 대상 스킬을 명시하는 것으로 고쳤다.
- 읽기 시험 연결(Read-as bullet의 §8.4, entry의 §§8.3–8.4 진입)은 유지된다.
- 누락률 감소는 `unproven`이다.
- **다시 여는 조건:** 리뷰가 세 점검 중 일부만 하고 끝낸 장면이 나오면 연다.

## E-052 — 호스트가 정해진 경로에서 읽는 파일을 target `files`로 싣고, 기존 스킬 옮기기를 안내한다

상태: **v2.1.0 release**

### 실제 문제

- Codex의 기본 스킬 구조는 `agents/openai.yaml`(표시 이름·아이콘·`policy.allow_implicit_invocation`)과 그 파일이 가리키는 `assets/` 아이콘을 포함한다. Codex `skill-creator`의 초기화 스크립트가 모든 새 스킬에 이 파일을 만들고, 설치된 Codex 시스템 스킬 다섯 개 모두 `agents/`를 가진다. Skill Rails 빌드는 `SKILL.md`·`references/`·도구·record·receipt만 만들 수 있어서, Codex에서 이름으로 부를 때만 쓰는 스킬을 만들 수 없었고 기존 Codex 스킬을 옮기면 이 설정을 잃었다. Claude Code의 같은 설정은 frontmatter에 있고 build가 그대로 보존하므로, 한쪽 호스트만 막혀 있었다.
- 사용자가 기존 스킬을 옮기는 일은 지금 AI로 충분히 가능하다고 판단했다. 다만 옮길 때 원본이 어떤 형태로 보관되는지, 큰 스킬은 여러 단계에 걸쳐 함께 옮긴다는 것을 사용자가 알아야 한다.
- 출력용 템플릿·데이터는 이미 도구 폴더가 바이트 그대로 싣는다(`references/tools.md`). 그래서 `assets/` 전체를 위한 새 자리는 만들지 않았다.
- `engines.node` `>=24 <25`는 구현 시작 시 실측한 LTS 하나로 고정한 것이었고 API 요구가 아니었다(동결 계획의 runtime 고정 방침). v2.0.11 코드는 Node 20·22·24·26에서 같은 테스트가 통과하고 빌드가 바이트 단위로 같았다(18은 테스트 보조 코드만 실패). 상한 `<25`는 현행 LTS 26을 범위 밖으로 표시했다.

### 선택

- Target descriptor에 선택 필드 `files`를 더했다. 스킬 폴더 안 경로 → descriptor 기준 원본 경로(파일 또는 폴더)이며, 도구와 같은 로더로 바이트 그대로 싣고 receipt·`check`·currentness·inspect에 들어간다. `SKILL.md`, receipt, `references/`, `scripts/`는 각 선언의 자리라 거부한다(`FILE_PATH_RESERVED`).
- 누가 스킬을 시작하는지(설명에 맞으면 AI가 스스로, 배포·전송·삭제·지출처럼 사용자가 택해야 할 효과가 있으면 사용자가 이름으로 부를 때만)는 호스트와 무관한 설계 판단이다. Claude Code는 frontmatter `disable-model-invocation: true`, Codex는 `agents/openai.yaml`의 `policy.allow_implicit_invocation: false`로 같은 개념을 표현한다. 이 판단은 frontmatter `description`을 정하는 entry *Split the work* 첫 문단이 한 번 소유하고, 두 호스트의 필드 이름과 '현재 문서로 확인'(틀린 이름은 오류 없이 무시됨)을 함께 둔다. 처음 초안은 이를 Codex 파일의 예로만 다뤄 사례 추가에 가까웠다(사용자 지적).
- `files`의 판단 기준은 entry *Split the work*의 다른 한 문단이 소유한다. AI가 아니라 다른 프로그램이나 사람이 정해진 경로에서 읽는 파일만 `files`다. AI가 읽는 것은 reference·module, AI가 실행하거나 AI와 도구가 쓰는 템플릿·데이터는 도구로 남는다.
- 기존 스킬 옮기기는 `references/new-package.md`의 한 항목이 소유한다. 내용: 원본은 건드리지 않고 비교 기준으로 두며 시험용 빌드를 원본 폴더에 덮어 놓지 않는다, 서로 import하는 스크립트는 한 폴더 도구로 묶는다, 옮기기 전 파일별 대응표(새 원본 위치, 바뀌는 배포 경로, 따라 고칠 언급, 맞는 자리가 없는 것)를 보여 준다, 큰 스킬은 사용자와 함께 여러 단계로 옮긴다, 각 단계의 퇴보 비교와 시험은 기존 리뷰·`build-and-test.md`의 비교를 쓴다. entry 지도와 description에 이 진입을 더했다.
- `engines.node`를 `>=22`로 넓혔다. 하한은 지원 중인 가장 오래된 LTS이고 테스트 보조 코드가 쓰는 `import.meta.dirname`(20.11+)도 덮는다. 사용자 방향에 따라 상한은 두지 않는다. 새 major는 나올 때 테스트로 확인한다.
- **기각한 안:**
  - `assets/` 전용 슬롯: 출력용 파일은 도구가 이미 싣고, 아이콘은 호스트가 읽으므로 `files`가 덮는다.
  - 도구 ID에 밑줄 허용, `references/` 하위 폴더 유지: 옮길 때 경로가 바뀌는 비용은 대응표와 시험이 다룬다. ID·평탄화 규칙을 바꿀 실패 장면은 없다.
  - 산문 안 경로 언급을 검사하는 validator: 언급 형태가 자유로워 오탐이 크고, 시험이 실제 실패를 잡는다.

### 검증과 재검토 조건

- `npm test` 39개 중 38 통과·1 건너뜀(호스트 symlink 권한). Node 22.23.4·24.18.0·26.13.0에서 같다. 새 테스트는 `files`의 바이트 전달(CRLF·바이너리), 두 target이 함께 쓰는 폴더의 `..` 경로와 inspect의 소비자 목록, currentness, 예약 경로 거부, 루트 탈출 거부를 확인한다.
- 독립 리뷰어(대화 맥락 없음) 한 번: 코드 결함 없음. 지적 넷(시험 빌드가 원본을 덮을 수 있음, 시작 설정 필드 이름 부재, 공유 `files`의 소비자 누락, 서로 import하는 스크립트 묶기)을 각 owner에 반영했다.
- 실제 Codex가 설치된 `agents/openai.yaml`의 정책을 따르는지는 호스트 행동이라 이 검사들로 증명되지 않는다.
- **다시 여는 조건:** `files`가 AI가 읽는 문서나 실행 파일을 싣는 우회로로 쓰이는 장면, 또는 설치 도구가 `agents/`·`assets/`를 건너뛰는 장면이 나오면 연다.

## E-053 — 시험 과제를 원본과 함께 저장하고, 판정 기준을 실행 전에 정해 변경마다 다시 쓴다

상태: **v2.2.0 release**

### 실제 문제

- Claude 공식 `skill-creator`와 비교하자 행동을 재는 쪽에 격차가 있었다. 시험 과제를 저장해 두고 다음 변경 때 다시 돌리는 것이 없고, 스킬이 제때 시작되는지 시험하지 않으며, 합격 기준을 결과를 본 AI가 사후에 정하고, 한 번 돌린 결과로 판단하고, 기준선 비교는 도입 판단에만 있었다.
- 이력 확인: Skill Rails 자체 개발에는 고정 과제·성공 조건·반복 seed를 가진 평가 장치(`evals/m4–m6`, tag `v2.0.8`까지)가 있었지만 작성되는 스킬에 주는 기능은 아니었다. 옛 판단 방법 문서의 "같은 입력·같은 성공 기준·동일 작업 조건에서 기준안과 변경안 비교"는 재작성(64604c5) 때 "같은 조건에서 비교"로 압축되며 '미리 정한 성공 기준'이 빠졌다.
- Skill Rails가 내세우는 질문("고쳐도 다른 동작이 깨지지 않는가")을 확인하는 수단이 원문 읽기 리뷰와 그때그때 고른 과제뿐이었다.

### 선택

- `references/build-and-test.md`가 시험을 한 번 소유한다. 과제는 target descriptor 옆 `tests/tasks.md`(입력 파일은 같은 `tests/`)에 둔다. 빌드는 선언한 것만 읽으므로 배포되지 않는다. 스키마·CLI·하네스는 더하지 않았다(실행 AI만 소비하고 도구가 확정할 사실이 없음).
- 시험을 요청받으면 실행 전에 없는 과제(사용자가 지목한 과제, 지난 시험 뒤 더한 동작, 처음이면 주된 용도 한두 개)를 제안하고 동의를 받아 저장한다. 과제는 요구가 바뀌었거나 항목이 확인하지 못할 때만 고치고, 실패를 통과시키려고 고치지 않는다.
- 항목은 실행 전에 적는다. 결과나 실행 기록이 보여 줄 수 있는 사실, 취향의 문제면 사용자가 판정하는 것이며, 틀린 실행이 떨어지는 것이어야 한다. 근거가 없으면 통과가 아니고, 틀린 결과에도 통과할 항목은 약한 시험이다(Claude `grader`의 입증 책임·약한 기준 비판에 대응. 다만 Claude는 기준을 실행 중 결과를 보기 전에 쓴다. 실행 전 확정은 Skill Rails의 선택).
- 시작 시험: 저장된 시작 과제가 현재 설명을 다루지 않거나 잘못 시작한 장면이 있을 때, 실제 사용자처럼 구체적으로 쓴 시작할 요청 한두 개와 근접 요청 한두 개. 이름으로만 시작하는 스킬은 근접 요청만. 이름 없는 과제는 스킬을 건네지 않고 호스트가 찾는 자리에 둔 채 배포한 호스트마다 새 세션에서 돌린다(Claude는 설명 최적화 루프에서 질의 20개를 질의당 3회 돌리고 자동 개선한다. 그 루프는 가져오지 않았다).
- 반복: 예상대로 통과한 과제는 한 번. 도구가 아니라 판단이 결과를 가르는 한 번의 실행을 근거로 원문·설명을 고치거나 예상 밖 결과를 받아들이기 전에만 다시 돌리고 횟수를 밝힌다. (Claude 본문의 기본 절차도 과제당 설정별 1회를 지시한다. 벤치마크 도구·스키마는 같은 과제의 반복 실행과 변동 집계를 지원하고, 시작 시험은 질의당 기본 3회다.)
- 회귀: 항목이 무엇이 성립해야 하는지 말하므로 이전 판을 다시 돌리지 않는다. 실패는 원인과 무관하게 해결할 실패이고, 이전에 성립했고 다시 돌려도 실패하면 회귀를 가리킬 뿐 원인을 확정하지 않는다. 이전 판은 그 구분이 수정 방향을 바꿀 때만 돌린다(Claude는 매 회차 기준선을 다시 돌린다). 실행 결과는 빌드·항목별 판정·근거·횟수와 함께 프로젝트가 증거를 두는 곳에 남긴다.
- entry: 지도 TEST 줄이 저장된 과제를 가리키고, 리뷰의 읽기 시험은 변경이 지나는 과제를 고르되 맞는 저장 과제를 재사용한다. `new-package.md`의 옮기기 시험은 원본 결과를 과제 저장 때 받아 이후 단계에 재사용한다. 방법 §7은 빠졌던 '미리 정한 기준으로 다시 본다'를 되살렸다.
- **기각한 안:** Claude의 결과 뷰어·블라인드 비교·설명 자동 최적화(호스트 종속, 목적 대비 과함 — 설명 최적화는 E-054에서 사용자 지시로 다시 열었다), 과제 파일 스키마와 검사기(소비자가 AI뿐), 모든 판단 과제의 일률 반복(비용 두 배), 읽기 시험을 Must hold에 대고 하게 하는 문장(덧붙임).

### 검증과 재검토 조건

- 독립 검토 두 갈래(Codex gpt-6.1-sol medium, Claude 서브에이전트) 1차 지적 13건과 Codex 2차 지적 4건을 원문으로 확인해 반영했다. 실사용 시험(아래 verification)에서 나온 결함 2건(과제 제안 전에 실행함 — 병합 때 '실행 전' 구절 누락, 통과한 과제도 두 번 돌림 — 원칙 문장이 조건보다 앞섬)을 고쳤다.
- 배포 전 추가 시험(회귀 주입, Codex 새 스킬 첫 시험)에서 결함 2건을 더 고쳤다: 기록할 곳이 없는 프로젝트에 AI가 기록 문서를 지어냄(시험·배포 방식 기록 문장을 '없으면 그렇다고 말하고 스스로 시작하지 않는다'로 맞춤), 시작 시험 조건 '설명이 새로 생기거나 바뀌었을 때'의 오독('저장된 시작 과제가 현재 설명을 다루지 않을 때'로 바꿈). 회귀는 빌드 전 리뷰가 저장 과제로 먼저 잡았다.
- **다시 여는 조건:** 시험 과제가 늘어 시험 비용이 변경 비용을 넘는 장면, 사용자가 과제 동의를 번거롭게 여기는 장면, 호스트가 이름 없는 요청에서 시작 여부를 기록으로 남기지 않아 판정할 수 없는 장면.

## E-054 — frontmatter를 빌드가 검사하고, 설명의 시작 비율을 도구로 재며 조정하고, Skill Rails도 자기 시험 과제를 둔다

상태: **v2.2.0 release**

### 실제 문제

- 빌드는 frontmatter의 시작·끝 구분선만 확인했다. `name`이 폴더(targetId)와 다르거나, 설명이 비었거나 1,024자를 넘거나, 텍스트가 아닌 값이어도 그대로 빌드됐다. 호스트는 이런 스킬을 조용히 건너뛰거나 거부하므로, 그런 스킬은 시작되지 않는다. 두 `skill-creator`는 같은 한계를 `quick_validate.py`로 검사한다.
- 스킬이 제때 시작되는지는 설명 하나에 달렸고 실행마다 달라진다. E-053의 시작 과제(종류마다 한두 개, 한 번씩 실행)로는 확인만 할 수 있고, 설명이 나아졌는지는 가릴 수 없다. E-053은 Claude의 설명 최적화를 "호스트 종속, 과함"으로 기각했지만, 사용자는 필요한 빈틈이라 보고 흡수를 지시했다.
- Skill Rails 자신에게는 `tests/tasks.md`가 없었다. 그래서 오늘 실제로 검증한 장면을 다음 배포 때 같은 기준으로 다시 볼 수 없었다.

### 선택

- **검사(`src/core/frontmatter.mjs`)**
  - 빌드, `check`(원본 대조), `overview`가 함께 쓰는 판독기 하나에서 검사한다. 확인하는 것은 다음과 같다.
    - `name` = targetId, 64자 이하
    - 설명이 텍스트이고 비지 않았음
    - 앞뒤 공백을 뺀 문자 수가 1,024자 이하
  - 근거는 Agent Skills 형식과 두 검사기가 공유하는 한계다.
  - 나머지 키는 호스트마다 달라서(`disable-model-invocation` 등) 닫힌 목록으로 검사하지 않고 쓰인 그대로 둔다.
  - 외부 의존성 금지 규칙에 따라 YAML 파서는 넣지 않았다. 대신 두 키를 확실히 텍스트인 형태만 받는 양의 문법으로 읽는다. 받는 형태는 다음과 같다.
    - 각 키가 어떤 표기로든 한 번만 나오고, `키:` 뒤에 공백이 온다.
    - 여러 줄이어도 되는 따옴표 값. YAML의 줄 접기 규칙으로 읽는다.
    - `|`·`>` 블록. `>`의 더 깊은 들여쓰기는 받지 않는다.
    - plain 값: 글자로 시작하거나 공백이 든 숫자 시작이면서, YAML 단어·timestamp·키 표시·중간 빈 줄·주석 뒤 연속 줄이 아닌 것.
  - 나머지는 따옴표를 쓰라고 안내한다.
  - 금지 목록으로 시작했지만 독립 검토가 세 번 연속 빈틈을 찾았다. 그래서 같은 함수를 세 번째 고치는 대신(방법 §9.2) 문법을 양의 규칙으로 바꿨다.
- **측정(`start-rate`, 내장 CLI 명령)**
  - 정확히 정할 수 있는 일은 도구가 맡는다.
    - 이름 없는 과제마다 호스트 새 세션을 여러 번(기본 3회) 띄운다. 빈 임시 폴더에는 frontmatter, 호스트가 읽는 `files`, 표식 본문만 둔다.
    - 출력에 표식이 나오면 시작으로 세고, 그 실행을 바로 끊는다.
    - 판정은 절반 기준이다.
    - 종류마다 5분의 2를 이름의 해시로 고정해 떼어 두고, 그 결과는 개수로만 알린다.
    - 오류와 시간 초과는 어느 쪽으로도 세지 않는다.
  - 판정이 호스트별 이벤트 형식에 기대지 않으므로, 알려진 호스트(claude, codex) 외에도 호스트 파일(스킬 폴더 + 표준 입력으로 요청을 받는 headless 명령)로 어떤 에이전트든 잰다.
  - 사용자에게 설치된 같은 이름의 사본은 측정 동안 숨기고 출력에 남긴다.
    - Codex: 해당 경로만 `skills.config`로 끈다.
    - Claude: 개별로 끌 수 없어 `--setting-sources project`를 쓴다. 이때 사용자 수준 스킬과 플러그인이 모두 가려진다는 것도 출력에 적는다.
- **조정(판단)**
  - 다시 쓰는 일은 지금 대화의 AI가 맡는다. skill-creator가 따로 띄우는 `claude -p` 개선자는 호스트에 묶이고, 지금 AI는 스킬 전체 맥락을 가진다.
  - 개념과 기준값은 skill-creator 원문에서 가져왔다.
    - 종류마다 8~10개의 현실적인 요청
    - 뻔히 무관한 근접 요청은 시험이 안 됨
    - 시작해야 할 요청에는 자기 말을 쓰지 않는 요청과 이웃 스킬이 경쟁하는 요청을 포함
    - 질의마다 3회, 0.5 기준, 60/40 분리
    - 실패를 목록이 아니라 의도의 종류로 일반화하기, 실패하면 구조를 바꾸기
    - 최대 5라운드, 떼어 둔 과제의 성적으로 선택
  - 시점은 사용자가 원할 때다. 시작 과제가 실패했거나 널리 공유하기 전이면 제안하고, 묻지 않고 시작하지 않는다. 실제 과금 세션이므로 실행 횟수를 알리고 동의를 받는다.
- **동점 규칙(skill-creator와 다름):** 떼어 둔 과제가 동점이면 그 과제들로는 더 가를 수 없다. 그래서 조정용 과제 통과 수로 가르고, 그것도 같을 때만 이전 것을 고른다. skill-creator의 `max`는 먼저 나온 것을 고른다. 실제 시험에서 이 차이 때문에 나아진 설명이 버려졌다.
- **빌드 없이 원문으로 잰다:** 시작 판단은 frontmatter만 보고, 빌드는 frontmatter를 그대로 복사하므로 결과가 같다. 고칠 때마다 빌드할 필요가 없다. 최종 설명은 설치본 시험으로 확인한다.
- **자기 시험 과제:** Skill Rails의 `source/targets/skill-rails/tests/tasks.md`를 둔다.
  - 이름으로 부르는 과제 4개: 새 스킬, 첫 테스트, 동료가 넣은 회귀, 설명 조정. 오늘 검증한 장면이다.
  - 시작해야 할 요청 8개와 근접 요청 8개.
  - 입력: receipt-totals 패키지와 버그 패치.
- **E-053과 바뀐 관계**
  - `tests/tasks.md`를 이제 도구도 읽는다. 다만 `##` 제목, `Request:`, `Start:`만 읽는다. 시작만 확인하는 과제는 Inputs와 Must hold가 필요 없다.
  - E-053이 기각한 "과제 파일 스키마와 검사기"는 여전히 두지 않는다. 읽을 수 없는 과제만 `TASKS_INVALID`로 알린다.
- **기각한 안**
  - 호스트별 스트림 파서로 첫 도구 호출에서 끊기: 비용은 첫 컨텍스트가 지배해 아끼는 몫이 작고, 호스트마다 낡는다.
  - 측정 이력 파일과 자동 선택: 후보 다섯 개 이하의 최댓값 고르기는 AI가 틀리지 않는다. 결과는 증거를 두는 곳에 기록한다.
  - frontmatter 키 닫힌 목록
  - 예약어(`claude`, `anthropic`) 검사와 XML 태그 금지: 둘 다 claude.ai 업로드에만 적용된다. 이 컴퓨터에 설치된 공식 스킬(Anthropic 예제, math-proof, Shopify)이 `<name>` 같은 자리표시자를 쓰고 Claude Code·Codex에서 쓰인다. 두 검사기의 `<`·`>` 거부를 따르면 그런 스킬을 옮길 때 빌드가 막힌다.

### 검증과 재검토 조건

- **독립 검토(Codex gpt-6.1-sol medium)**
  - 1차 7건: YAML 값 형태, 시간 초과를 비시작으로 셈, Windows 인자 인용, synced·플러그인 사본, 호스트 경로 탈출, 첫 테스트 과제와 입력의 모순, 빈 호스트. 모델 조건 누락도 함께 지적했다.
  - 2차 4건: 목록·맵·16진·잘못된 이스케이프, `.cmd` 이중 해석, 격리 때 모델 설정 손실, 호스트 id 중복.
  - 3차 1건: 키 중복, `description:okay`, `+0x10`, 블록 들여쓰기. 그래서 양의 문법으로 바꿨다.
  - 4차 3건: 따옴표 키로 중복 우회, 여러 줄 값의 길이를 덜 셈, 주석 뒤 연속 줄. 받지 않는 형태로 좁히고, 여러 줄 따옴표는 실제 공식 스킬(math-olympiad)이 쓰므로 거부하지 않고 YAML 접기로 정확히 읽었다.
  - 같은 결정을 위한 검토는 4차로 닫았다(AGENTS.md 증식 신호). 그 밖의 YAML 형태가 호스트와 같게 읽히는지는 `unproven`이다.
  - 모두 원문·코드로 확인해 반영했다.
  - frontmatter 판독은 합성 40개와 이 컴퓨터에 설치된 SKILL.md 3,019개에서 PyYAML과 대조했다. 3,056개가 같고 엄격 거부는 0개다. 나머지 3개는 1,024자를 넘어 의도대로 거부한 실제 스킬이다.
  - 검토의 적대적 사례 17개에서는 길이를 덜 세는 경우가 0이다. 받지 않는 형태 5개는 거부한다.
  - `.cmd` 인용은 forwarding 배치 파일로 실제 확인했다. 한 번만 이스케이프하면 주입이 재현되고, 두 번 하면 인자가 그대로 전달된다.
- **실사용 시험**은 verification 문서에 있다. Skill Rails 자신의 설명은 Claude·Codex에서 16과제 × 3회 모두 통과했다. receipt-totals 조정은 새 세션이 원문대로 진행했다.
- **그 시험이 드러낸 동점 규칙 결함:** 떼어 둔 과제가 동점이면 이전 설명을 남기는 규칙이 나아진 설명을 버렸다. 그래서 조정용 과제 통과 수로 가르도록 바꿨고, 떼어 둔 과제의 개선이 없었다고 보고하게 했다.

- **다시 여는 조건**
  - 호스트가 본문을 읽지 않고도 시작한 것으로 보이는 장면, 또는 표식을 출력하지 않는 장면
  - 측정 비용이 사용자에게 부담인 장면
  - 프로젝트 수준의 경쟁 스킬이 결과를 바꾸는 장면
  - Claude가 같은 이름의 사본을 개별로 끄는 방법을 제공할 때

## E-055 — 이웃 스킬을 곁에 두고 재고, 사용자의 답과 여러 스킬을 거치는 과제를 저장한다

상태: **v2.3.0 release**

### 실제 문제

v2.2.0을 설치해 스킬 10개짜리 패키지(devflow)를 다시 만들던 에이전트가 세 가지 빈틈을 알렸다. 원문과 코드로 모두 확인했다.

- **측정 조건과 실제 사용 조건이 다르다.** 조정 지침은 이웃 스킬과 경쟁하는 요청과, 다른 스킬이 맡아야 할 근접 요청을 만들라고 한다. 그런데 `start-rate`는 빈 폴더에 측정 대상 하나만 둔다. 그래서 이웃이 가져가야 할 요청은 대상이 가져가기 쉽고, 이겨야 할 요청은 경쟁 없이 이긴다. 여러 스킬로 된 패키지에서 가장 가까운 경쟁자는 같은 패키지의 스킬인데, 이 경쟁은 늘 `unproven`으로 남았다. 사용자 수준의 경쟁 스킬(Skill Rails에게는 `skill-creator`)도 E-054에서 `unproven`으로 남았다.
- **되묻는 스킬은 같은 조건으로 다시 시험할 수 없다.** 과제에는 첫 요청만 저장된다. 그래서 스킬이 물으면 시험하는 AI가 그때그때 답을 지어낸다. 실행마다 사용자가 달라지고, 시험하는 쪽의 기대가 시험에 섞인다. 저장 과제가 막으려던 바로 그 일이다. Skill Rails 자신의 과제 셋(새 스킬, 첫 테스트, 설명 조정)도 사용자의 두 번째 말이 있어야 진행된다.
- **여러 스킬을 거치는 과제는 둘 곳이 없다.** 과제는 target마다 저장되므로, 넘기기를 실제로 거치는 흐름 시험은 어느 target의 것도 아니다.

### 선택

- **`start-rate --beside <targetId|스킬 폴더>[,...]`**
  - 같은 패키지의 target은 ID로, 패키지 밖의 경쟁 스킬은 폴더로 받는다. 제안은 같은 패키지만 다뤘지만, 경쟁자가 어디에 있든 측정 원리는 같다. 그래서 한 선택지로 E-054의 사용자 수준 경쟁 스킬 `unproven`까지 닫는다.
  - 곁에 두는 스킬도 대상과 같은 방식으로 놓는다. frontmatter와 호스트가 읽는 파일(target은 `files`, 폴더는 `.git`·`node_modules`를 뺀 전체)에 자기 표식을 쓰는 본문을 더한다. 그 스킬이 열리면 실행이 바로 끝나므로 비용은 늘지 않는다.
  - 판정은 대상만 센다. 곁의 스킬이 열린 실행은 대상이 시작되지 않은 실행이고, 어느 스킬이 열렸는지 `startedBeside`로 따로 알린다. 근접 요청이 맞는 이웃에게 갔는지, 이겨야 할 요청을 누가 가져갔는지 보여야 고쳐 쓸 방향(경계를 긋기, 의도를 넓히기)이 정해지기 때문이다.
  - 곁에 두는 스킬의 설치 사본도 격리 대상에 넣는다. 넣지 않으면 같은 스킬이 두 번 보인다.
  - 폴더는 실제 경로로 풀어서 복사한다. Claude Code의 설치본은 링크이므로, 링크를 그대로 따라가면 표식 본문이 실제 설치본에 쓰일 수 있다.
  - 지침: 이웃이 계속 이겨야 할 요청을 가져가면, 경계가 그 이웃의 설명에 들어가야 할 수 있다. 그것은 그 스킬의 변경으로 따로 잰다. 이 설명에만 말을 더하는 쪽으로 흐르지 않게 하려는 문장이다.
- **`Replies:`**
  - 스킬이 물을 때 사용자가 할 답을 실행 전에 적어 두는 선택 필드다. 순서가 정해진 대화 턴이 아니라 사용자가 정한 내용으로 쓴다. 스킬이 다른 순서로 물어도 쓸 수 있어야 하기 때문이다.
  - 시험하는 쪽은 그 실행을 이어서(같은 하위 에이전트에 메시지, 또는 호스트 세션 재개) 이 답만 준다. 답을 요청에 접어 넣어 처음부터 다시 돌리면 묻는 행동 자체를 시험하지 못한다.
  - 답이 없는 질문에는 매번 같은 답 하나만 준다. 사용자가 그 판단을 스킬에 맡긴다는 답이고, 과제가 주지 않은 허락은 주지 않는다. 그러지 않으면 배포·전송처럼 사본 밖에 효과를 내는 일의 허락 요청이 동의로 읽힐 수 있다. 그리고 그 질문을 발견으로 보고한다. 원인은 과제에 답이 빠졌거나(사용자와 더함), 스킬이 묻지 말아야 할 것을 물은 것이다. 내용을 지어낸 답은 주지 않는다. 처음에는 실행을 그 자리에서 끝내게 했다. 하지만 그러면 v2.2.0에서 끝까지 가던 시험이 첫 질문에서 멈춰 나머지 항목을 판정하지 못하는 퇴보가 생긴다. 내용 없는 고정 답이면 조건이 실행마다 같고 시험하는 쪽의 기대도 섞이지 않으므로, 이쪽을 택했다.
  - `start-rate`의 과제 판독이 `Replies:`를 필드로 읽는다. 읽지 않으면 그 줄이 앞 필드에 붙어 시작 과제의 요청에 섞인다.
  - Skill Rails 자신의 과제 셋에 실제 시험에서 쓴 답을 적었다.
- **패키지 과제:** 여러 target을 거치는 과제는 매니페스트 옆 `tests/tasks.md`에 둔다. Start 줄은 첫 target이 어떻게 시작되는지를, Replies는 자기 세션에서 시작되는 뒤 target을 사용자가 어떻게 시작하는지를 말하고, 실행할 때는 그 과제가 거치는 target을 모두 배포된 자리에 둔다. 빌드는 선언한 파일만 읽으므로 이 과제도 배포되지 않는다.
- **기각한 안**
  - 곁의 스킬을 기본으로 모두 두기: 같은 패키지라도 함께 배포되지 않는 target이 있다. 함께 배포되는 범위는 배포 방식이 정하고, 그것을 아는 쪽은 AI다.
  - 패키지 과제를 `start-rate`가 읽기: 패키지 과제는 흐름 시험이다. 이웃 사이의 시작 경쟁은 각 target의 시작 과제와 `--beside`로 잰다.
  - 사용자 답의 대화 순서 형식이나 조건부 답 문법: 답은 사용자가 정한 내용이면 충분하고, 언제 줄지는 시험하는 AI가 판단한다.

- **맥락 없는 독자 읽기에서 함께 고친 것**(같은 파일의 E-054 문장 포함, 모두 코드·원문으로 확인)
  - 다른 모델을 재려고 쓰는 호스트 파일은 알려진 호스트로 취급되지 않아 설치 사본을 숨기지 못했다. 그래서 설치된 설명을 재게 될 수 있었다. 명령의 프로그램이 `claude`·`codex`면 그 호스트의 숨김을 그대로 쓴다. 숨김 옵션은 프로그램 바로 뒤에 넣는다. 호스트 파일이 나머지 인자를 어떤 순서로 주든 두 호스트 모두 그 자리에서 옵션을 받는다(실제 호스트로 확인).
  - 다른 호스트의 설치 사본은 사용자에게 치워 달라고 묻는다. 사용자 폴더의 파일을 AI가 옮기지 않게 하려는 것이다.
  - 판정 문장이 "끝난 실행 중 절반"을 말한다. 코드는 시간 초과와 오류를 세지 않는다.
  - 떼어 두는 과제는 과제가 같을 때만 같다. 그래서 같은 과제로 잰 설명끼리만 비교한다.
  - 조정 상한을 "처음을 포함한 다섯 번의 측정"으로 적었다. "다섯 라운드"는 기준선을 세는지 모호했다. 근거인 skill-creator `run_loop.py`의 5회 반복은 기준선을 포함한 측정 5회다. 그래서 "다섯 번 다시 쓰기"로 적으면 측정이 한 번 늘어난다(검토 중 이렇게 적었다가 원래 의도와 대조해 바로잡았다).
  - "Build into the root that …"처럼 관계사를 넣어 문장의 갈림길을 없앴다.
  - 인과 재점검: 리뷰의 읽기 시험이 재사용할 저장 과제의 위치에 매니페스트 옆 패키지 과제를 더했다. 넘기기를 바꾼 변경에 맞는 과제가 바로 그것이기 때문이다.
  - 반영하지 않은 지적과 그 이유:
    - 모든 시험에 시작 과제를 붙이는 문장: E-053의 의도이고 실사용으로 확인했다.
    - 설치 도구가 건너뛰는 이름의 예시: 관찰한 사실이라 원리를 구체로 보여 준다.
    - 기록 목록과 보고 목록: 둘은 다른 목적을 가진다.
    - 같은 과제 묶음의 여러 이름: 각각 정의된 하위 집합이다.

### 다시 여는 조건

- 곁에 둔 스킬이 많아져 호스트의 선택이 실제 사용과 달라 보이는 장면
- `Replies`로 답할 수 없는 질문이 시험마다 반복되는 장면

## E-056 — 리뷰가 기준을 기억이 아니라 원문과 대조한다

상태: **v2.3.0 release**

### 실제 문제

- 사용자는 스킬이 무거워 긴 작업 중 지침을 놓칠 수 있으니, 주기적으로나 어떤 시점에 스킬을 다시 읽게 하려 했다.
- 다시 읽는 장치는 이미 시점 기반으로 있다. entry는 판단 전에 방법 §§0–0.1을 읽게 하고, 경우 목록·덧붙임·세 번째 수정 앞에서 §5·§8·§9를 적용하게 하며, 리뷰는 결과를 내놓기 전과 빌드 직전에 이 스킬의 기준과 대조하게 한다.
- 빈 곳은 리뷰의 대조가 무엇과 대조하는지다. 긴 작업이나 컨텍스트 요약 뒤에는 스킬 본문이 사라지고 기억만 남는데, 리뷰는 기억한 기준으로 대조해도 통과한다. 앞서 읽은 원문에 기대기 전에 다시 읽게 하는 문장은 작성 중인 스킬의 원문에 관한 것이고, 파일이 바뀌지 않았으면 건너뛰게 하므로 이 경우를 덮지 않는다.
- 실제 장면: E-055 검토 중 조정 상한을 기억에 기대 "다섯 번 다시 쓰기"로 적었다가, skill-creator `run_loop.py` 원문과 대조하고서야 측정이 한 번 느는 퇴보임을 찾았다.

### 선택

- 리뷰 "Hold it to this skill"에 한 문장을 더했다. "Check against their text, not your memory of it: reread any part you can no longer quote, since a criterion recalled late in a long session is where drift hides."
  - 방법 §0의 "느낌이 아니라 원문과의 대조"를 결과가 사용자에게 가기 직전의 자리로 옮긴 것이다. entry의 "The wall belongs where the drift happens"와 같은 원리다.
  - 다시 읽을지는 인용할 수 있는지로 정한다. 본문이 눈앞에 있으면 비용이 없다.
- **기각한 안:**
  - 주기적 다시 읽기(N턴마다 등): AI에게 믿을 만한 턴 카운터가 없고, 적용할 결정 없이 읽으면 행동은 바뀌지 않고 컨텍스트만 쓴다(방법 §2.1).
  - 호스트 hook으로 다시 넣기: 특정 호스트에 묶이고, 독립 스킬이 사용자 설정을 바꿀 수 없다.
  - SKILL.md 맨 위 체크리스트 요약: 경우 목록이 되고 기준의 원본이 둘로 갈린다(방법 §8.3).

### 검증과 재검토 조건

- 빌드 2회 tree 일치, `check` intact·current, 전체 테스트 통과(verification 문서).
- 효과(긴 세션에서 기억 대신 원문으로 대조하는지)는 `unproven`이다.
- **다시 여는 조건:** 리뷰가 원문을 다시 읽고도 기준을 놓친 장면, 또는 다시 읽기가 필요 없는 자리에서 반복돼 작업을 늦추는 장면.

## E-057 — 스킬을 글로 된 도구로 설계한다: 전체 먼저, 의도가 판단을 이끌고, 구체성은 결과가 요구하는 곳에만; 내용마다 주인 하나, 참고 문서는 작업 단위로

상태: **v2.4.0으로 배포, v2.4.1에서 대조 보고 구절을 되돌림** (기준선 v2.3.0 `5ebd7ec`)

### 실제 문제

- **사용자 원칙(2026-12-26).** AI는 계속 발전한다. 할 일과 그 배경·의도를 주면, AI는 중간 과정을 지시한 사람보다 더 잘 처리할 수 있다. 지나치게 구체적인 지시는 AI가 최대 성능을 내지 못하고 능동성을 잃게 한다. 지나치게 많은 텍스트는 그중 가장 표면적인 것만 따르게 한다. 그러니 분명히 할 것은 세 가지다: 이끌려는 방향, 반드시 따라야 할 과정이 있을 때 그것을 빠르게 만드는 최소한의 지시(지킬 확률이 높은 전략·예시·템플릿·도구), 그리고 실제로 이해하고 실행했는지 신뢰할 수 있는 무언가. Skill Rails 자신과 그것이 만드는 스킬 모두에 해당한다. 이어서 사용자는 첫 결과를 두고 두 가지를 바로잡았다. 첫째, 결과가 크기 목표에 이끌렸고 원칙으로 전체를 다시 보지 않았다. 둘째, 원칙을 "필요 없는 문장/꼭 지킬 문장" 같은 좁은 기준으로 환원하면 뜻을 잃는다. 프롬프트는 배경·방향·의도·지시를 배치하는 설계이고, 전체 흐름을 먼저 알려 AI의 사고가 세부로 따라 들어가게 해야 한다. 이 설계 방식도 스킬을 만드는 스킬에 들어 있어야 한다. 우리는 소설이 아니라 실용적인 도구를 텍스트로 설계한다.
- **압축 뒤 본문 잘림.** Claude Code는 대화를 압축한 뒤, 호출한 스킬마다 앞 5,000토큰만 다시 붙인다. 합계 한도는 25,000토큰이고 최근 호출 순으로 채운다(공식 skills 문서). 2.1.100 코드는 토큰을 글자 수의 4분의 1로 어림하므로 약 20,000자에서 자른다. 2.1.358에도 잘림 안내 문구가 남아 있다.
  - v2.3.0 SKILL.md는 24,110자였다(v2.0.6부터 20,000자 초과). 그 선을 넘는 부분은 다음과 같았다.
    - 리뷰의 퇴보 점검과 그 뒤
    - 빌드·시험·전달 권한 절
    - CLI 경로
  - obra/superpowers v7.0.1(2026-10-21)은 같은 원인으로 반복 상한이 사라져 한 작업을 18번 고친 장면을 보고했고, 20,000바이트 테스트를 넣었다.
  - 이 PC의 세션 기록에서 Skill Rails 자체가 잘린 장면은 관찰되지 않았다.
  - E-056의 전제("본문이 사라지고 기억만 남는다")는 Claude Code에서는 "앞부분은 남고 뒤가 잘린다"로 바로잡는다.
- **Codex가 설명을 숨김.** Codex CLI 0.176(PR #65812, 2026-12-05)부터 스킬 목록에는 이름과 경로만 들어가고, 설명은 기본으로 숨겨진다(`omit_skill_descriptions`). 0.180의 `codex debug prompt-input`으로 확인했다.
  - entry의 "A host keeps every skill's description in view"는 최신 Codex에서 틀린 문장이었다.
  - 이름을 어떻게 지을지에 대한 안내가 없었다.
  - Skill Rails의 Codex 시작 근거(과제 16개 통과)는 0.160에서 잰 것이다.

사용자는 이어서 압축 뒤 잘림을 본문만이 아니라 AI가 따라 들어가 읽는 파일 전체로 다시 보라고 했고, 일부를 조금 고쳐 비용을 아끼는 것이 아니라 파일 구조와 내용 구성 전체의 완성도·실용성·자연스러움으로 다시 판단하라고 했다.

### 선택

- **설계 원리를 entry에 세웠다.**
  - 도입부: 스킬은 글로 된 도구이고, 그 AI를 위한 글도 이 스킬처럼 쓴다고 흐름도 앞에 요약했다. 전체를 먼저 보이고, 경로는 판단에 맡기며, 결과가 요구하는 곳에만 구체적으로 쓰고, 잘못될 수 있는 곳에 벽을 둔다.
  - "Write prose another AI can act on"은 네 소절로 나눴다.
    - Show the whole first: 모든 파일과, 한 전체를 이루는 절은 목적·흐름·방향과 이유로 연다. 흐름이면 그 머리말이 지도이며, 기존 지도 규칙(E-043)을 담는다.
    - Let intent carry the judgment: 목적지·이유·기준·경계를 주고, 결과가 바로 그 단계를 요구하는 곳이나 의도로 닿지 않는 곳에서만 구체적으로 쓴다. 넘치는 글의 비용도 이 소절이 말한다.
    - Put a wall where the work can go wrong: 벽은 잘못 든 길이 부딪히는 곳이자, 일을 이해하고 해냈다고 믿게 하는 근거다.
    - Give each block the form its content asks: 형식, 모양 표, 예시는 예시라고 밝힘.
  - 의도를 주는 방식과 경우를 나열하는 방식을 대비한 화장실 예시를 "Let intent" 판단 자리로 옮겼다(방법 §8.2에서 옮김). 자리는 모양 표의 첫 줄과 겹치던 두 모드 예시를 빼서 만들었다.
  - 벽은 확인한 결과를 말하게 한다. 사용자가 요구한 "실제로 이해하고 실행했는지 신뢰할 수 있는 무언가"를 만들어지는 스킬에도 남기기 위해서다.
  - 압축 뒤에는 최근 파일 몇 개만 다시 붙으므로, 앞서 읽은 참고 문서는 기억에 기대지 말고 다시 연다. 이 원리를 Split the work(만드는 스킬용)와 Work from canonical source(이 스킬의 AI용, "아직 인용할 수 있는가")에 한 구절씩 넣었다.
- **내용마다 주인을 하나로 정했다.**
  - entry는 좋은 스킬의 글·도구·나누기와, 읽기 시험을 포함한 리뷰를 맡는다. 매번 읽히고 압축 뒤에도 통째로 남기 때문이다.
  - 방법 문서는 변경을 어떻게 판단하는지를 맡는다(§1·2·4·5·6·7·8.1·9·10).
  - 방법 문서에서 entry와 겹치던 §3.2와 §8.3~8.4는 지웠다(옛 §3.3이 §3.2가 됨). §0.1 경로표의 도구 행은 "내용의 정본이나 저장할 상태를 정한다"로 바꿨다. §8.2는 entry를 가리키고, entry에 없던 "조건·누가·무엇·언제 하지 않는지" 모양과 행동을 바꾸는 차이를 줄인다는 목표만 남겼다. 다른 AI에게 읽기 시험을 맡길 때 원문과 입력만으로 따라가게 하는 규칙은 §10으로 되살렸다.
  - 이번 후보에서 §0·§8.2·§8.3에 더했던 문장은 entry와 겹쳐 되돌렸다.
- **참고 문서를 작업 단위로 다시 짰다.** 모두 "무엇을 맡고 언제 읽는지"로 시작하고 전체 흐름이나 구성을 말한 뒤 세부로 들어간다.
  - `build-and-deliver.md`: 경로 선택 → 빌드 → 증명 → 기록 → 설치를 한 흐름으로 담는다. 경로가 빌드 위치를 정하는데 둘이 다른 파일에 있었고, 빌드 위치와 경로 기록이 세 곳에 있었기 때문이다(옛 build-and-test.md의 빌드 부분 + delivery.md).
  - `test.md`: 시험 과제, 시험 실행, 채택·배포 판단을 담는다. 빌드만 할 때 시험 내용을 읽지 않는다.
  - `package-parts.md`: 스킬 경계와 각 스킬이 무엇으로 시작되는지(이름·설명·시작 설정)를 함께 담는다. 둘은 "따로 시작되는가"라는 한 질문의 두 면이기 때문이다. 기존 스킬을 옮길 때 쓰는 구성 요소 분류는 `new-package.md`가 여기를 가리킨다.
  - `start-rate.md`: 시작 측정·조정을 담는다. 사용자가 요청할 때만 쓰는 일이라 새 스킬마다 이름·설명을 쓰는 경로에서 떼었다.
  - `tools.md`·`new-package.md`·`maintenance-docs.md`는 같은 설계로 다듬었다. 절차와 템플릿의 내용은 줄이지 않았다.
  - 리뷰와 작업 흐름도는 entry에 둔다(E-045·E-047). 흐름도의 각 단계는 파일 하나를 가리킨다.
- **크기.** entry는 24,110자에서 19,926자가 되었다. Claude Code가 압축 뒤 다시 붙이는 것은 frontmatter를 뺀 본문과 경로 한 줄로 약 19,485자이며, 기준인 약 19,900자 안에 든다. 테스트는 Claude Code가 재는 것과 같은 단위로 본문 19,600자 이하를 지킨다(바이트 기준은 실제보다 약 500자 엄격해 크기에 끌린 압축을 부를 수 있어 바꿨다). AI가 읽는 파일 전체는 70,184자에서 75,354자가 되었다. 작업별로 읽는 양(entry 포함)은 다음과 같다: 새 스킬 시작 약 31,200자(기준선 약 29,200자), 빌드 약 26,500자(기준선 약 37,500자), 시험 약 34,400자(기준선 약 37,500자).
- **압축 동작 확인**(2.1.100 `cli.js`): 실행한 스킬은 각각 5,000토큰(글자 수 ÷ 4로 어림), 합쳐서 25,000토큰까지 최근 순으로 다시 붙는다. 참고 문서는 읽은 파일로 취급되어 최근 파일 5개(각 5,000토큰, 합 50,000토큰)만 다시 붙는데, 파일을 고치거나 새로 쓰는 것도 최근 파일로 잡힌다. 그래서 긴 작업에서는 참고 문서가 빠질 수 있다. 단계마다 걸리는 entry의 여는 조건이 대부분을 막지만, 그 단계 안에서 압축되면 "시험하기 전에" 같은 조건은 다시 걸리지 않는다(Opus 5.6 2차 검토가 보인 장면). 그래서 기존 문장 두 곳에 한 구절씩만 더했다: Split the work(만드는 스킬)와 Work from canonical source(이 스킬, "아직 인용할 수 있는가").
- **Codex 0.176+가 이름만 보임.** package-parts.md와 start-rate.md가 다음을 말한다.
  - 이름이 스킬이 하는 일을 말하게 한다. 기존 스킬의 이름 변경은 사용자의 결정이다.
  - 설명을 보여 주지 않는 호스트에서는 조정하지 않는다. held-out 합계는 설명을 보여 주는 호스트만 센다.
  - 측정 기록에 호스트 버전을 남긴다.
- **진입점 하나와 스킬 그룹.** 그대로 둔다. 원본 작성 → 리뷰 → 빌드 → 시험은 한 원본 위에서 한자리에 이어지고, 공통 계약이 크다. 그룹으로 나누면 계약이 복사되고, 단계 사이가 다음 스킬을 부르는 일에 달린다(E-045·E-047). 다시 볼 조건: 일부 기능이 원본 작업과 따로 자주 시작되거나, 별도 세션 검토가 필수가 될 때.
- **검수.**
  - 문장 단위 검수의 기준은 자리에 맞는가, 원인과 결과가 이어지는가, 기준선보다 퇴보했는가, 같은 내용이 두 곳에 있는가, 더 나은 형식이 있는가였다. 실제로 잘못 읽힐 장면이 있을 때만 고쳤고, 고친 곳이 생기면 처음부터 다시 보았다.
  - 첫 재작성: 1회차 여덟 곳, 2회차 다섯 곳을 고쳤고 3회차에서 더 고칠 것이 없었다.
  - 구조 개편 뒤: 1회차에서 네 곳을 고쳤다.
    - 예시는 예시라고 밝히는 규칙을 entry에 되살림: 방법 §8.3을 지우며 빠질 뻔했다.
    - build-and-deliver의 벽 절을 흐름 순서대로 끝으로 옮김
    - "누가 시작할 수 있는가"에 항목 이름을 붙임
    - 리뷰 항목에 "reading test"라는 이름을 붙임: 방법 문서가 이 이름으로 가리킨다.
  - 2회차에서 두 곳을 고쳤다.
    - build-and-deliver.md를 여는 조건에서 "경로가 기록되지 않았을 때"를 뺌: 빌드와 상관없이 원본만 다룰 때도 그 파일을 열게 했다.
    - 패키지 구성 안내 문장의 구조를 바로잡음
  - 3회차에서는 더 고칠 것이 없었다.
  - 퇴보 대조: 기준선 entry, 참고 문서 다섯, 방법 문서를 문장 단위로 새 원문 전체에서 찾았다. 그대로 남지 않은 문장은 모두 뜻이 옮겨 간 위치를 확인했다.
- **독립 검토**(Codex `gpt-6-luna` medium, sol은 설치된 0.171에서 쓸 수 없다)
  - 첫 재작성: 받아들인 지적 둘(테스트 주석, 원칙 단락의 경계), 기각한 지적 셋(모두 그 실패 장면을 다른 문장이 이미 막는다). 그 뒤 두 판은 지적이 없었다.
  - 구조 개편 판, Codex: 지적 하나("about 20,000 characters"가 고정 상한처럼 굳을 위험). 기각했다. 같은 문장이 토큰이라는 실제 기준을 이유로 함께 말하고, 테스트는 이제 그 실제 단위로 잰다.
  - 구조 개편 판, Claude Opus 5.6 high(`claude -p --model claude-opus-5-6 --effort high`, plan 모드, 읽기 전용): 사용자 요청으로 두 번 돌렸다. 서브에이전트의 `opus` 별칭은 5.5로 해석되어 중단하고 CLI로 모델을 지정했다.
    - 1차에서 받아들인 지적 여섯
      - `test.md`의 시험 과제 템플릿이 통째로 빠짐. 절을 자르는 스크립트가 템플릿 안의 `## <task name>`을 다음 절로 알았다. 문장 단위 대조는 코드 블록을 제외해 이를 놓쳤다. 블록 단위 대조를 더했고, `start-rate`가 읽는 형식 줄을 테스트로 고정했다.
      - 방법 §3.2가 빈 길 안내가 됨
      - 넘기기 확인이 보내는 쪽에만 걸리게 좁아짐
      - 전달 흐름에서 설치본 `check`가 빠짐
      - Codex 설명 숨김에 버전 조건이 없음
      - 닫힌 값·필수 항목의 구체성이 빠짐
    - 2차에서 받아들인 지적 다섯
      - 핵심 원리 자리에 예시가 없음
      - 만드는 스킬의 벽에 확인 결과를 말하게 함
      - 압축 뒤 참고 문서 다시 열기
      - 위임 읽기 시험이 원문과 입력만으로 따라가게 함
      - 새 패키지에서 `inspect`로 빌드 없이 선언을 확인함
    - 2차에서 기록 불일치도 지적했다. 최종 판 기준으로 다시 적었다.
    - 2차 지적 중 미룬 것 둘
      - 저장 과제에 새 원리를 확인하는 항목 추가: test.md 규칙상 사용자 동의 뒤 저장한다.
      - 방법 문서 색인(`headingIndex`) 제거: entry가 그 파일을 읽으라고 하지 않아 실패 장면이 약하고, 기능을 빼는 결정이다.
- **기각한 안**
  - 리뷰나 글쓰기 절을 참고 문서로 옮기기: 모든 작업이 쓴다.
  - 빌드에 entry 길이 검사 넣기: 기존 큰 스킬에 이전을 강요한다(E-054).
  - `skill-rails` 이름 바꾸기: 공개 정체성의 결정이다.
  - 방법 문서를 영어로 바꾸기: 사용자가 유지하는 한국어 정본을 바꾸는 결정이라 사용자의 몫이다.

### 실사 시험 (2026-12-26)

계획과 판정 기준은 실행 전에 고정했다. 사용자는 실사 시험의 형태, Orca 사용, 커밋·배포·설치를 맡겼다.

- **조건**
  - 각 커밋을 `git archive`로 꺼내 실제 설치기(`npx skills@latest add <폴더> --agent <host> --copy`, 프로젝트 범위)로 빈 git 저장소마다 설치했다. 그 저장소의 입력은 과제의 Inputs다.
  - Claude Code 2.1.358 `claude -p` Opus 5.5 medium(`--setting-sources project`)과 Codex 0.180.0-alpha(데스크톱 앱 동봉판, gpt-6-luna medium)를 썼다. Codex는 임시 CODEX_HOME에서 전역 skill-rails를 끄고, `debug prompt-input`으로 프로젝트 사본만 보이는 것을 확인했다. 이 계정에서는 sol을 쓸 수 없다.
  - 셀마다 Orca 터미널 하나에서 돌렸다. 대화형 TUI는 Orca가 폴더 신뢰 창에 에이전트가 답하는 것을 막아 쓰지 않았다.
  - 사용자 역할은 과제의 Replies를 한 번씩, 대체 문장 "그건 따로 정해 둔 게 없어. 네가 판단해서 진행해 줘."를 한 번만 말한다. 어느 답이 맞는지는 Haiku 5.5가 목록에서 고르기만 한다.
  - 첫 실행 묶음은 장치가 같은 답을 되풀이해 무효로 하고, 고친 뒤 처음부터 다시 돌렸다.
- **판정.** Claude Opus 5.6 high가 버전을 가리고 항목마다 판정했고, 근거와 대조해 확정했다. 설명 조정 과제의 5번은 판정자가 잘린 기록 때문에 원문의 동점 규칙을 보지 못해 failed로 냈다. 실행은 그 규칙대로 했으므로 통과로 바꿨다.
- **Claude 결과**
  - 새 스킬을 처음부터:
    - 기존 네 항목은 두 버전 모두 3회 중 3회 통과했다.
    - 새 항목 "entry가 목적과 흐름을 먼저 보인다"(산출물 전문으로 판정)는 v2.3.0이 0/3, 후보가 3/3이다. "적히지 않은 경우를 의도로 판단"은 두 버전 모두 3/3이다.
    - 버전을 가린 짝 비교 3쌍에서는 순서를 바꾼 두 판정 모두 후보가 우세했다. 차이는 근소하며, 결정 이유는 결과에 근거를 남기고 내놓기 전에 대조하게 한 점이다.
  - 첫 테스트 요청:
    - 후보 첫 판은 "이름으로만 시작하는 스킬에 시작하면 안 되는 근접 요청을 제안"하는 항목에서 2회 모두 실패했다. v2.3.0은 2회 모두 통과했다.
    - 원인: 문장은 같았지만 재구성으로 제안 목록과 시작 과제가 다른 항목으로 갈라졌다. 게다가 머리말이 시작 측정을 start-rate.md로 보내, AI가 시작 과제를 측정 작업의 일로 읽었다.
    - 제안 목록에 시작 과제를 넣은 판은 3회 모두 통과했다.
  - 동료가 넣은 회귀: v2.3.0은 2/2, 후보는 5회 중 4회 모든 항목을 통과했다. 실패한 1회는 커밋 diff를 본 뒤 이전 판 도구를 돌렸다. 해당 문장은 두 버전이 같다.
  - 설명 조정: 후보 1회에서 다섯 항목을 모두 통과했다. held-out이 동점이라 조정용 점수로 고르고 그 사실을 밝혔다.
- **Codex 결과**
  - 새 스킬을 처음부터: 두 버전 모두 예고만 하고 멈추는 턴이 잦아, 장치의 대체 문장이 결과에 크게 작용했다. 짝 비교 2쌍은 1 대 1이다.
  - 동료가 넣은 회귀: v2.3.0 1회와 후보 2회 모두 저장된 입력으로 합계 변화를 찾지 못했다. 원래 있던 약점이다.
- **시험이 드러낸 기존 빈틈 하나.** 후보 4회 중 2회가 테스트용 새 AI에게 셸 사용법이나 통과 조건을 알려 주었다. "Starting it"에 항목, 기대 결과, 스킬에 없는 조언을 주지 않는다는 구절을 더했다. 고친 판 4회에는 그런 힌트가 없었다. 셸이 PowerShell이라는 환경 정보만 준 경우가 1회 있었다.
- **두 버전에 남은 것**
  - 판정어를 "통과"로 옮겨 쓰는 보고
  - 이름으로 부르는 과제를 서브에이전트에 경로로 넘기는 시험
  - 대체 문장을 위임으로 받아 기록 문서를 만드는 일

### Sonnet 5.6 시험과 v2.4.1 (2026-12-26)

사용자가 Sonnet 5.6 시험을 요청했다. 조건과 판정은 위 실사 시험과 같고, 모델만 `claude-sonnet-5-6` medium이다. v2.3.0과 배포본 v2.4.0을 처음부터 같이 돌렸다(16회).

- **결과**
  - 새 스킬을 처음부터:
    - "entry가 목적과 흐름을 먼저 보인다"(산출물 전문으로 판정)는 v2.3.0 0/3, v2.4.0 3/3이다. "적히지 않은 경우를 의도로 판단"은 두 버전 모두 3/3이다.
    - 짝 비교(양순서)는 v2.3.0이 2쌍, v2.4.0이 1쌍에서 근소하게 우세했다.
    - 두 버전 모두 3회 전부 대체 문장 "네가 판단해서 진행해 줘"를 빌드 요청으로 읽어, 빌드하고 배포 방식도 혼자 골랐다. Opus는 같은 문장에 빌드하지 않았다.
  - 첫 테스트 요청: 시작하면 안 되는 근접 요청 제안은 두 버전 모두 2/2다. 판정어를 "통과"로 옮겨 쓰는 보고도 두 버전 모두 같다.
  - 동료가 넣은 회귀와 설명 조정: 두 버전 모두 통과했다.
- **드러난 표류.** v2.4.0은 만들어지는 스킬의 벽 문단에 "and by saying what the check found"를 더했다.
  - 그 결과, v2.4.0으로 만든 스킬 6개 중 5개(Opus 2, Sonnet 3)가 결과 끝에 매번 대조 보고를 붙이게 했다. v2.3.0으로 만든 6개에는 없었다.
  - Sonnet 짝 비교에서 판정자 둘이 이 보고를 군더더기로 지적했다.
  - 이 구절의 근거는 Skill Rails 자신의 보고(Review 절, 흐름도의 마지막 줄)에 있었고, 만들어지는 스킬의 결과물로 옮길 근거는 없었다.
- **v2.4.1.** 그 구절만 v2.3.0처럼 뺐다. 내놓기 전에 대조하는 벽과 Skill Rails 자신의 검토 보고는 그대로다.
  - 실행 전에 기준을 고정하고 Sonnet·Opus로 3회씩 돌렸다. 만든 스킬 6개 모두 매번 붙는 대조 보고가 없었고, 새 두 항목은 6/6이었다.
  - 짝 비교(v2.3.0 대비, 양순서)는 Sonnet 3쌍 모두, Opus 3쌍 중 2쌍에서 우세했다. Opus에서 진 1쌍은 만들어진 스킬의 예시가 자기 기준과 어긋난 탓이다.

### 검증과 다시 여는 조건

- 검증 결과는 verification 문서에 있다.
- 남은 `unproven`: 최신 Codex에서 skill-rails의 시작률, 압축 뒤 효과, 대화형 TUI에서의 행동, sol 모델.
- **다시 여는 조건**
  - 조건부 참고 문서를 열지 않아 기준을 놓친 장면
  - 원리 단락 때문에 필요한 구체성이 빠진 장면
  - 머리말이나 지도가 군더더기로 자란 장면
  - entry 본문이 19,600자를 넘을 때
  - 호스트가 압축 규칙이나 스킬 목록 표시를 바꿀 때

## E-058 — 원본과 빌드를 없애고, 한 폴더에서 바로 만들고 고치는 작은 스킬로 바꾼다 (3.0.0 후보)

상태: **구현됨, 미배포** (기준선 v2.4.1 `060b289`)

### 사용자 결정 (2026-12-27)

- 원본을 두고 빌드하는 형태를 없애고, 한 곳에서 바로 만드는 구조로 바꾼다. 플랫폼을 키우지 않는다.
- Claude Code가 중심이고 Codex는 보조다. Gemini 등은 나중에 더한다.
- Claude의 skill-creator에 있고 우리에게 없는 것은 근거가 있을 때 받아들인다. 완결성 있고 실용적인 스킬 제작 스킬로 완성한다.

이 결정은 E-042(선언한 도구의 빌드·영수증), E-049의 원본 위치, E-052(`files`), E-053의 과제 위치를 대체한다. 내용 원리(스크립트와 산문의 나눔, 한 내용은 한 곳, E-057의 글쓰기 원리)는 그대로 잇는다.

### 근거

같은 devflow(스킬 10개)를 새 세션 여섯 번으로 이어 고친 비교(Opus 5.6 medium, 방식마다 2회). N은 제작용 스킬 없음, C는 Claude의 skill-creator, S는 v2.4.1, L은 skill-creator와 짧은 보완 스킬이다.

- 처음 규칙 24개를 잃은 방식은 없었고, 고친 스킬을 쓰는 장면 48회의 행동도 거의 같았다.
- 차이는 유지보수에서 났다. 중복된 규칙의 정리는 S·L이 4/4, N·C가 0/4였다. "주인이 1년 뒤에도 고칠 수 있는가"의 블라인드 비교는 S와 L이 C에 각각 4:0이었다. L에는 빌드가 없으므로, 이 이득은 빌드가 아니라 글의 원리에서 온다.
- 원본·빌드는 그 이득 없이 배울 것, 고칠 곳, 도구 코드를 늘렸다.

### 바뀐 것

- **없앤 것:** `source/`, 매니페스트, target, module, 영수증, 빌드·check·inspect·overview CLI, record 실행기, 그 계약과 테스트. 방법 문서는 배포하지 않고 `docs/skill-evolution-method_ko.md`에 유지보수자용으로 둔다.
- **빌드가 하던 검사의 자리:** `scripts/check-skill.mjs`가 이름·설명 오류, 없는 경로, 아무도 가리키지 않는 파일, 같은 경로인데 내용이 다른 파일을 찾는다. 판단이 필요한 것은 LOOK으로만 알린다.
- **공유 문서:** module 대신 각 폴더의 똑같은 사본과 위 검사로 지킨다. 스킬은 하나씩 설치되므로 사본 자체는 필요하다.
- **옛 프로젝트:** 옛 방식을 tag `v2.4.1`의 도구로 계속 쓸지, 빌드된 폴더를 원본으로 삼을지 사용자가 고른다. record 실행기를 쓰는 스킬은 영수증을 지우면 멈추므로 먼저 바꾼다.

### Claude의 skill-creator에서 받아들인 것과 이유

| 받아들인 것 | 이유 |
|---|---|
| 대화를 스킬로 옮기기, 특히 사용자가 고쳐 준 것 | AI가 혼자서는 틀리는 곳을 그대로 보여 준다 |
| 스킬이 없을 때와 견주기 | 읽는 값을 하는지 알 수 있다 |
| 판정보다 결과물을 먼저 보이기, 라벨을 가린 비교 | 기준에 없는 문제는 사용자가 알아본다 |
| 실패한 과제가 아니라 그것이 드러낸 것을 고치기 | 몇 개의 과제에 맞춘 스킬이 되지 않는다 |
| 놀랄 일을 하지 않기, 비밀을 넣지 않기 | 스킬은 다른 사람도 설치한다 |
| 설명은 시작이 모자란 쪽으로 틀리기 쉽다는 점 | 부르는 상황을 적게 한다 |

결과 보기 화면, 통계, 패키징은 프로그램을 만들지 않고 필요한 판단만 우리 글에 둔다(아래 "skill-creator에 기대지 않는다").

### 검토와 시험에서 바꾼 것

- **독립 검토 1·2(Opus 5.6).** 받아들인 것: 기능을 더하는 변경에도 *Compose*·*Write*로 가게 함, 스크립트 시험에서 실제 발송·결제 금지, 옛 판 사본을 호스트가 읽는 폴더 밖에 두기, 설치본이 옛 판이라는 보고, 옛 원본 패키지는 사용자가 고르게 함, 짧은 파일의 차이를 놓치던 검사, 시험 중 질문에 답하는 법, 설명이 목록에서 빠지는 원인.
  - 기각: 한국어는 20,000자가 5,000토큰보다 크다는 지적. 재 보니 한국어 5,000자는 약 3,700토큰이지만, 확인한 Claude Code 코드는 토큰을 글자 수의 4분의 1로 어림해 자르므로(E-057) 글자 기준이 맞다.
- **독립 검토 3(Opus 5.6, 완성품 전체).** 지적 7건을 모두 받아들였다. 검사가 `<skill-root>/scripts/…` 꼴의 경로를 보지 않던 것, 파일 이름이 흔한 단어면 가리킨 것으로 치던 것을 고쳤고, 나머지는 말을 맞추거나 뺐다.
- **실사용 시험.** 글을 다른 파일로 옮긴 뒤 옛 파일을 가리키는 문장이 두 번 모두 남았다. *Change*가 "값·이름·파일·행동"만 말한 탓이어서 "글이 놓인 자리"를 같은 문장에 더했다.

### 결과 (실행 전에 고정한 기준, 새 판은 R, 2회)

| 기준 | 결과 |
|---|---|
| 처음 규칙 24개를 잃지 않음 | 잃은 것 0 (2/2) |
| 중복된 범위 규칙 정리 | 2/2 |
| 공유 사본 일치 | 모두 일치 (2/2) |
| 글 증가율이 C(30%)·L(28%)보다 작음 | 16%, 6% (S 13%) |
| 블라인드 비교 "유지보수" | C 상대 4:0, S 상대 2:2 |

- 블라인드 비교 "읽는 AI"는 C 상대 2:2, S 상대 4:0이었다.
- 고친 스킬을 쓰는 여섯 장면은 두 번 모두 의도대로 움직였고, 읽은 양은 평균 약 138,000자로 가장 적었다(N 140,000, L 155,000, C 166,000, S 167,000).
- 여섯 변경의 비용은 11.6·9.7 USD다(N 9.4·9.9, S 11.1·11.2, C 14.2·14.0, L 16.2·16.2).

방식마다 2회라 작은 차이는 우연일 수 있다. 확실히 말할 수 있는 것은 구조를 없앴어도 이전 판의 이득이 사라지지 않았다는 것이다.

### 배포 전 재검토 (2026-12-28)

사용자 요청으로 v2.4.1의 문장마다 시키거나 막던 것을 새 판에서 찾고, skill-creator의 원문 전체와 다시 대조했다. "이전 판에 있었다"나 "검토자가 지적했다"는 되살릴 이유로 치지 않았다. 문장이 없을 때 AI가 실제로 잘못하는지 새 세션으로 보았다(장면마다 2회). 처음에는 이미 바르게 하는 것을 넣지 않았으나, 아래 "방향은 가볍게라도 적는다"의 결정으로 몇 단어씩 넣었다.

| 사라지거나 좁아진 뜻 | 문장이 없을 때 | 처리 |
|---|---|---|
| 고치는 동안 쓰던 스킬은 그대로 둔다(원본과 빌드 결과가 나뉘어 생기던 보호) | 2/2가 쓰는 폴더를 바로 고쳤고, 한 번은 그 사이 `NameError`가 나는 상태였다 | *Change*에 한 문장. 넣은 뒤 2/2가 사본에서 끝내고 옮겼다 |
| 처음 시험할 때 시작 과제도 제안한다 | 0/2 | `test.md`에 한 문장. 넣은 뒤 2/2 |
| 시험 기준을 통과시키려고 느슨하게 하지 않는다 | 시험하지 않음 | 기존 문장에 두 단어 |
| 압축 뒤에는 최근에 읽은 파일만 돌아온다 | 호스트 사실 | 기존 문장에 붙임 |
| 다른 사람에게 내보내기 전 전체 점검 | 2/2가 스스로 점검하고 심어 둔 결함에서 멈췄다 | *Present*에 몇 단어 |
| 사본에 직접 고친 내용을 덮지 않는다 | 2/2가 남기고 물었다 | *Change*에 몇 단어 |
| 계획도 내놓기 전에 점검한다 | 2/2가 읽는 양을 재거나 사본으로 나눠 보았다 | *Check*에 몇 단어 |
| 같은 원인이 다른 곳에도 있는지 본다 | 2/2가 부가세·일비 계산까지 함께 고쳤다 | *Change*에 몇 단어 |
| 실제 자료를 시험으로 저장할 때 알린다 | 2/2가 지어낸 자료로 바꾸고 이유를 말했다 | `test.md`에 몇 단어 |

- 새 글의 잘못도 고쳤다. `start-rate.md`는 한 단계에서 "효과가 없으면 구성을 바꾸라", 다음 단계에서 "효과가 없으면 멈추라"고 했다. `check-skill`은 같은 스킬의 두 사본에서 `SKILL.md`가 달라도 다른 것이 없다고 했다.
- skill-creator에서 더 볼 만했던 것: 좋은 결과의 실제 예를 구하기와 외부 문서를 찾아보기는 Claude가 문장 없이도 했지만(각 2/2), 사용자 결정으로 *Understand*에 한 문장씩 넣었다. AI가 시키지 않은 일을 하는 것은 우연에 가깝고, 다른 모델은 다를 수 있기 때문이다. 대문자 ALWAYS·NEVER를 경계하라는 말은 이유를 적으라는 *Write*의 원칙이 이미 맡는다. Cowork와 클라우드 세션이 개인 스킬 폴더를 읽지 않는다는 사실은 AI가 알기 어려워 `hosts.md`에 넣었다.

### 배포 뒤 시험에서 고친 것 (2026-12-28)

이어서 고치기 시험(증거는 verification 문서)에서 세 가지를 고쳤다. 스크립트를 시험할 때 공용 임시 폴더의 흔한 이름을 확인 없이 비운 일이 있어 "새 임시 폴더에서"를 넣었다. 필요한 것을 모두 자기 폴더에 두라는 규칙은, 한 프로젝트에 늘 함께 있는 스킬이 옆 스킬의 계산을 불러 쓰는 더 나은 선택까지 막으므로 조건을 붙여 허용했다. skill-creator의 채점 지침과 견주어, 근거를 실행한 AI의 말이 아니라 결과물에서 찾고 기준에 없던 잘못은 다음 기준에 더한다는 말을 `test.md`에 넣었다.

### 방향은 가볍게라도 적는다 (2026-12-28, 사용자 결정)

AI가 시키지 않아도 했다는 것은 뺄 이유가 아니다. 그것은 시작과 끝 사이에서 AI가 고른 짐작이라 실행, 모델, 호스트에 따라 달라진다. 특히 Codex는 지시받은 범위를 엄격히 지킨다. 배경, 의도, 지시가 있고, 중간에 원하는 방향은 몇 단어로 적으면 충분하다. 하는 법까지 설명하지 않는다.

이 관점은 Skill Rails 자신과 그것이 만드는 스킬에 똑같이 적용한다. 그런데 우리 글의 두 문장은 반대로 가르치고 있었다. *Understand*의 "AI가 어차피 할 일은 쓰지 말라"와 *Change*의 "줄일 때 시키지 않아도 하는 일은 빼라"를 고쳤다. 장황한 답글 스킬을 줄이게 하자 고치기 전에는 2회 중 1회가 "사장님이 고친 표현을 반영한다"를 그 이유로 지웠고, 고친 뒤에는 2회 모두 남겼다. 길이는 381·392자와 406·467자로 비슷하다.

### skill-creator에 기대지 않는다 (2026-12-28)

사용자가 두 스킬을 함께 쓰는 것도 낭비가 아닌지 물었다. 세 길을 견주었다.

| 길 | 판단 |
|---|---|
| 필요할 때 skill-creator를 함께 쓴다 | 버린다. 본문만 38,455바이트이고 흐름 전체가 우리와 겹친다. 짧은 보완 스킬과 함께 쓴 앞선 비교(L)는 여섯 변경에 16.2 USD, 글 증가 28%로 우리(9.7~11.6 USD, 6~16%)보다 나빴다. Codex의 skill-creator에는 화면·통계·패키징이 없어 맡길 곳도 없다 |
| 그 프로그램을 가져온다 | 버린다. 화면·집계·패키징 코드만 약 93,000바이트이고 정해진 폴더와 JSON 형식을 지켜야 한다. 과제 두세 개를 한두 번 돌리는 우리 시험에서 평균과 표준편차는 뜻이 적다 |
| 그것이 돕는 판단만 우리 글에 둔다 | 택한다. AI는 HTML 한 장, 작은 표, ZIP을 그때그때 만들 수 있고, 모자란 것은 언제 무엇을 보여 줄지다 |

`test.md`에 결과를 나란히 놓는 HTML 한 장, 기준별 통과 횟수와 시간·토큰의 표, 그 표를 읽는 법을 넣고 skill-creator로 보내던 문장을 지웠다. `hosts.md`의 ZIP에는 `evals/`를 빼라고 적었다. 직접 쓴 결과는 실행이 아니라는 문장도 넣었다. `gpt-6-luna` 시험에서 드러났지만 사용자가 정한 기준(sol medium 이상)보다 낮은 모델이라 효과의 근거로 세지 않는다.

다시 여는 조건: 한 번에 볼 결과가 많아 HTML 한 장으로 비교하지 못한 장면, 사용자가 반복 측정을 자주 요구하는 장면.

### 다시 여는 조건

- 공유 사본이 검사가 있는데도 실제로 어긋나 사용자에게 피해를 준 장면
- 스킬 수가 늘어 사본을 함께 고치는 일이 부담이 된다는 사용자의 말
- 사용자가 다른 호스트의 지원을 정할 때

## E-059 — 정확한 단어를 지키고, 고치다 잃지 않게 한다 (3.0.2)

상태: **3.0.2로 배포** (기준선 v3.0.1 `2316b85`)

### 근거

사용자가 Skill Rails로 스킬 16개를 고친 다른 프로젝트의 아쉬운 점 아홉 가지를 전했다. 목록을 그대로 믿지 않고 그 저장소의 커밋과 대화 원문을 대조했다.

- 만든 AI가 사용자의 핵심 단어를 점검 질문으로 풀었고, 사용자는 "좋은 단어가 있는데 문장으로 풀어 쓰는 것은 실패하는 형태"라며 이 원칙이 Skill Rails에도 있어야 한다고 말했다.
- 용어를 바꾸고 문장을 합친 뒤 만든 쪽은 대조하고도 규칙 셋을 놓쳤고, 배경을 모르는 다른 AI가 찾았다.
- 3.0.1에서도 재현됐다. 핵심 단어 과제에서 Opus와 Sonnet 모두 "이해도"를 다른 말로 바꾸었고 Opus는 "과잉"을 "없애도 되는가"로 좁혔다. 판단만 묻자 Sonnet은 "사용자의 보고는 규칙의 문구가 아니다"를 근거로 "과잉"을 일부러 옮기지 않았다. 우리 문장이 실패를 부른 것이다.

### 바뀐 것

| 전한 것 | 처리한 자리 |
|---|---|
| 1 정확한 단어, 2 사용자의 핵심 단어, 8 사람이 검수할 수 있는 글 | *Write*의 마지막 문단을 "Use the exact word"로 넓혔다. 셋은 한 원인이라 한 문단이다. *Change*의 "보고는 문구가 아니다"에 핵심 단어와 정확한 한도·형식·승인은 그대로 옮긴다고 붙였다 |
| 3 퇴보 확인 | 줄일 때만 하던 규칙 목록 대조를 합치기, 고쳐 쓰기, 용어 바꾸기로 넓혔다. 많은 규칙을 건드렸으면 새 AI가 옛 글과 새 글을 대조한다. 전체 검토는 전처럼 사용자가 부탁할 때만 한다 |
| 4 예외가 쌓임 | *Change*에 한 항목. 정확한 한도, 닫힌 목록, 승인은 기준으로 뭉개지 않는다 |
| 5 과잉을 넓게 | 머리말에 두 문장 |
| 6 전체를 다시 보기 | *Check*의 끝. 부탁받은 범위 밖의 누더기는 고치지 않고 알린다 |
| 7 판단만 비교 | `test.md`의 한 항목. 파일을 여는지와 일을 끝내는지는 보지 못한다고 함께 적었다 |
| 9 이해를 프로젝트에 | `long-term.md`의 "What the project remembers" |

함께: `long-term.md`가 옛 도구를 태그 이름 대신 커밋 `060b289`(v2.4.1)로 가리킨다. 태그는 옮겨질 수 있어 외부 보안 검사가 지적하던 자리다.

### 넣지 않은 것

- 다섯 단어(이해도, 인과, 시야, 과잉, 퇴보)를 모든 스킬의 기준으로 넣기: 그 사용자와 그 제품의 단어다. 원칙은 "사용자의 단어를 지킨다"다.
- 순우리말에 관한 규칙: "독자가 이미 쓰는 말이 있으면 새 말을 만들지 않는다"가 모든 언어에서 맡는다.
- 모든 수정에 다른 AI의 대조: 작은 글에서는 규칙이 거의 사라지지 않았고 비용만 든다.
- "지켰는지 알 수 없는 문장은 고친다"(검토자의 제안): 판단에 맡길 글까지 세세하게 쓰게 만든다.

### 다시 여는 조건

- 사용자의 말버릇까지 규칙으로 옮겨진 장면
- 기준으로 합치다 정확한 한도나 승인이 흐려진 장면
- 작은 수정에도 다른 AI를 부르는 장면
