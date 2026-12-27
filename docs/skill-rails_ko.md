# Skill Rails 제품 경계

문서 상태: 현재 채택된 경계 (3.0.0)

## 목적

Skill Rails는 AI가 쓸 스킬을 만들고, 고치고, 오래 유지하게 돕는 작은 독립 스킬 하나다. 만들어진 스킬은 그것을 쓰는 AI가 읽고 해석하고 옮겨 적고 복구해야 하는 일을 줄여야 한다. 같은 입력이면 같은 답이 나오는 일은 스크립트가 맡고, 목적·예외·충분함·의미의 선택은 AI와 사용자가 맡는다.

성공은 내부 구조나 검사 수가 아니라, 만들어진 스킬이 쉰 번째 실행에서도 제 일을 하고 열 번째 변경 뒤에도 분명한 것이다.

지원 순서는 Claude Code가 먼저이고 Codex가 그다음이다. 다른 호스트는 사용자가 정할 때 더한다.

## 구조

- `skills/skill-rails/`가 원본이자 사용자가 설치하는 폴더다. 직접 고친다. 별도 원본, 빌드, 매니페스트, 영수증은 없다(E-058).
- `SKILL.md`는 모든 작업이 쓰는 것을 담는다: 목적, 작업 지도, 이해·구성·쓰기·변경·확인·보고. 나머지는 해당 작업에서만 연다.

| 파일 | 맡는 것 |
|---|---|
| `references/scripts.md` | 스크립트를 쓰거나 고칠 때 |
| `references/hosts.md` | 이름, 설명, 시작 설정, 두는 곳, 나누기 |
| `references/long-term.md` | 여러 스킬, 공유 파일, 넘기기, 프로젝트 유지보수 문서, 옛 원본 패키지에서 옮기기 |
| `references/test.md` | 시험 과제, 실행, 판정 |
| `references/start-rate.md` | 스킬이 스스로 시작되는 비율의 측정과 조정 |
| `scripts/check-skill.mjs` | 이름·설명의 오류, 없는 경로, 아무도 가리키지 않는 파일, 스킬끼리 같은 경로인데 내용이 다른 파일을 찾는다 |
| `scripts/start-rate.mjs` | 시험 과제마다 호스트의 새 세션을 띄워 시작된 횟수를 센다. 설명을 고치는 판단은 AI가 한다 |

- 스크립트는 Node 22 이상에서 외부 의존성 없이 돈다. 스크립트 검사 통과는 그것이 검사한 것만 증명하며, AI가 글을 따른다는 증거가 아니다.
- `SKILL.md` 본문은 20,000자 안에 둔다. Claude Code가 압축 뒤 스킬마다 앞 약 5,000토큰만 다시 붙이기 때문이다.
- 결과 비교 화면과 통계는 판단에 필요한 만큼만 글로 둔다: 결과를 한 HTML에 나란히 놓고, 통과 횟수·시간·토큰을 작은 표로 보인다. 전용 프로그램은 만들지 않고 다른 스킬 제작 스킬에 기대지 않는다. 대량 반복과 CI는 호스트의 기능(`claude plugin eval`)이 맡는다.

## 유지보수 자료

- 판단 방법은 `docs/skill-evolution-method_ko.md`다. 유지보수자용이며 설치되지 않는다.
- 도구 시험은 `tests/*.test.mjs`, 이 스킬의 시험 과제와 입력은 `tests/skill-rails/`다.
- 버전 2의 원본·빌드 구조와 record 실행기는 tag `v2.4.1`, 그보다 앞선 v1 결과와 legacy capsule은 tag `v2.0.8`에서 복구한다.

## 배포와 권한

- Repository와 package identity는 `jmp-develop/skill-rails`(2026-12-28 사용자 결정으로 `nanomia-ai`에서 이전)와 private metadata `@nanomia/skill-rails`, 스킬 이름은 `skill-rails`다. 공개 전달은 repository 기반 `npx skills@latest`이며 npm registry에 발행하지 않는다.
- Release, push, 전역 설치 교체, 공개 identity와 `latest` 전환은 사용자의 명시 승인 범위에서만 한다. Force push와 history rewrite는 승인되지 않았다. README는 사용자가 요청할 때만 바꾼다.

구현 결정과 그 이유는 Evolution 문서가, 증거는 verification 문서가 소유한다.
