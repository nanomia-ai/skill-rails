# Skill Rails 유지보수 상태

문서 상태: 교체형 현재 snapshot. 버전별 경과는 Git, 결정은 `docs/plan/implementation-evolution-plan_ko.md`, 증거는 `docs/implementation-verification_ko.md`가 소유한다.

최종 갱신: 2026-12-28 KST — 3.0.0 후보 구현과 시험, 배포 전 재검토 완료, 미커밋·미배포(E-058).

## 현재 위치

- 3.0.0 후보는 원본·빌드 구조를 없애고 `skills/skill-rails/` 하나를 원본이자 설치 대상으로 둔다. 구조와 각 파일의 역할은 `docs/skill-rails_ko.md`에 있다.
- 마지막 공개·설치 버전은 `v2.4.1`이다. 공식 경로는 `nanomia-ai/skill-rails` repository의 `npx skills@latest`이고 npm registry에는 발행하지 않았다. Node 범위는 `>=22`, 외부 의존성은 없다. 라이선스는 Apache-2.0이다.
- 검사는 `npm test`(9개)와 `node skills/skill-rails/scripts/check-skill.mjs skills/skill-rails`다. 후자의 LOOK 두 건(`agents/openai.yaml`, `scripts/run.mjs`)은 다른 스킬의 파일을 말하는 것이라 정상이다.

## 정확한 다음 진입

1. 사용자의 결정을 기다린다: 커밋·배포, README를 새 구조에 맞게 고칠지. README 두 파일은 아직 원본·빌드 구조를 설명한다.
2. 그 뒤의 변경은 실제 사용에서 나온 실패 장면에서 시작한다. 추가 시험 장치, 통계, 보기 화면을 만들지 않는다.
3. 다른 호스트(Gemini 등)는 사용자가 정할 때 더한다.
4. 알려진 소비자 `devflow`는 옛 원본 형식을 쓴다. 옮길지는 그 프로젝트에서 사용자가 정한다.
5. Force/history rewrite는 계속 금지한다. README는 사용자가 요청할 때만 바꾼다.

## 아직 unproven

`docs/implementation-verification_ko.md`의 "v3.0.0 후보" 절에 있다.
