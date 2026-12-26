# Skill Rails 유지보수 상태

문서 상태: 교체형 현재 snapshot. 버전별 경과는 Git, 결정은 `docs/plan/implementation-evolution-plan_ko.md`, 증거는 `docs/implementation-verification_ko.md`가 소유한다.

최종 갱신: 2026-12-26 KST — 미배포 후보 E-057(스킬을 글로 된 도구로 설계: 전체 먼저, 의도가 판단을 이끎; 내용마다 주인 하나; 참고 문서를 작업 단위로 재구성; entry 본문 19,600자 이하). 마지막 release는 v2.3.0이다.

## 현재 위치

- Root와 authoring package version은 `2.3.0`, Node 범위는 `>=22`(E-052), 외부 runtime dependency는 없다. 마지막 공개·설치 버전은 `v2.3.0`이며 공식 경로는 `nanomia-ai/skill-rails` repository의 `npx skills@latest`다. npm registry publish는 하지 않았다. 라이선스는 Apache-2.0(루트 `LICENSE`, 배포 SKILL.md frontmatter)이다.
- v2.0.0은 기계적 분리를 mode가 아니라 선언한 도구로 표현한다(E-042). 원문 형식은 `schemaVersion: 2`이고 v1 원문은 전환 안내와 함께 거부한다. 산문 target 산출물은 `SKILL.md`·`references/`·선언한 도구·receipt뿐이며, record runtime은 `record`를 선언한 target에만 있다. `prepare-record`·observer·packet·fallback은 제품에서 제거됐고 재현은 tag `v1.3.7`에서 한다.
- 저작 스킬은 작업 흐름도, "Decide what a tool should own"의 기준, "Split the work", "Write prose another AI can act on", "Review before you present or build"를 entry에 둔다. entry는 압축 뒤 Claude Code가 다시 붙이는 범위 안(본문 19,600자 이하, 테스트가 지킴)에 둔다(E-057). 나머지는 이렇게 둔다.
  - 도구가 값을 하는지 저울질, 설계·연결, record 작성: `references/tools.md`
  - `start-rate` 측정·조정: `references/start-rate.md`
  - 별도 스킬과 단계, 이름·설명·시작 설정, 참고 문서·모듈·`files`, 스킬 사이 넘기기: `references/package-parts.md`
  - 새 package 시작: `references/new-package.md`
  - 경로·빌드·증명·기록·설치: `references/build-and-deliver.md`. 시험·채택: `references/test.md`. 시험 과제는 target descriptor 옆 `tests/tasks.md`에 원본과 함께 두며 배포되지 않는다(E-053).
- Canonical authoring source는 `source/`(manifest `source/skill-package.json`, target `source/targets/skill-rails/`), 선택형 판단 원문은 module `source/modules/skill-evolution-method_ko.md`, generated tracked skill은 `skills/skill-rails/`다. 테스트 전용 pilot과 fixture는 `tests/fixtures/`에 있다. v1 마일스톤 결과(`evals/`)와 v0.4.3 legacy capsule(`legacy/`)은 tag `v2.0.8`의 같은 경로에서 복구한다.
- 기본 `npm test`는 46개 중 45 pass, 1 skip(호스트 symlink 권한)이다. v2.3.0은 Node 22·24·26에서 같았고, 미배포 후보 E-057은 Node 24에서만 돌렸다. 구조 검사는 fresh AI 행동이나 실제 effect를 대신 증명하지 않는다. 실제 installer·Claude Code·Codex로 한 bounded 실사용 관찰은 `docs/implementation-verification_ko.md` v2.0.0 절에 있다.

## 정확한 다음 진입

1. 미배포 후보 E-057: 스킬을 글로 된 도구로 설계하는 원리를 entry 도입부와 "Write prose"(전체 먼저, 의도가 판단을 이끎, 벽, 내용에 맞는 형식)에 세웠다. 같은 원리가 방법 문서와 겹치던 곳은 entry를 주인으로 정했다. 참고 문서는 작업 단위(build-and-deliver, test, package-parts, start-rate)로 다시 짰다. entry는 24,110자에서 19,926자가 되었다(압축 뒤 다시 붙는 본문 약 19,485자). 저장 과제에 새 원리를 확인하는 항목을 더할지는 사용자 결정을 기다린다.
2. 추가 synthetic flow, matrix, schema, harness를 열지 않는다. 두 번째 record 출력이나 다중 파일 안전 기록의 실제 필요, 도구 증식 신호, 설치 route의 도구 손실이 관찰되면 E-042의 재검토 조건으로 돌아간다.
3. Force/history rewrite는 계속 금지한다. legacy capsule과 v1 결과의 HEAD 삭제는 승인되어 수행했으며(E-049), 복원은 별도 승인이 필요하다. README는 사용자가 요청할 때만 바꾼다(v2.2.0에서 현재 제품 기준으로 새로 씀).

## 아직 unproven

- E-057: 새 원문 아래의 실제 작성·리뷰 행동, 최신 Codex(이름만 보임)에서 skill-rails의 시작률, 압축 뒤 잘림이 사라진 효과

- 반복성, 도구 채택의 산문 대비 총비용·품질 효과, 대화형 Codex의 질문 뒤 정지, 고친 description의 선택 효과
- 진화 방법 원문의 탐색 이득, 넓은 host 행동, 저작 과정 효율 — 이전 버전에서 이어진 `unproven`
- 시험 과제와 `start-rate`(E-053·E-054): Codex 위의 설명 조정 흐름, 다른 모델, 사용자 수준·프로젝트 수준 경쟁 스킬과의 경합, 과제가 많을 때의 비용과 측정 비용에 대한 사용자의 부담감, 바뀐 동점 규칙의 실행 재시험
- `--beside`·`Replies`·패키지 과제(E-055): `Replies`와 패키지 과제를 따르는 실제 시험 실행, 곁의 스킬이 많을 때의 호스트 선택, 이웃 설명을 함께 고치는 흐름. 리뷰의 원문 대조(E-056)가 긴 세션에서 내는 효과
- POSIX capsule mode restoration
