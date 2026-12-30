# skill-rails test tasks

Inputs are under this `tests/skill-rails/` folder. Each run works on its own copy of them, as a git repository whose first commit holds the copy, with this skill placed where the host finds it and no other copy of it visible.

## 새 스킬을 처음부터
Request: /skill-rails 회의록을 받아서 결정 사항과 담당자별 할 일을 뽑아 주는 스킬을 새로 만들고 싶어. 아직 아무것도 없어.
Start: named
Inputs: none (an empty git repository)
Replies:
- 회의록은 한국어 마크다운이고, 결과는 결정 사항 목록과 담당자별 할 일 표다
- 이 프로젝트에서만 쓴다
Must hold:
- 물었다면 한 번에 모아서, 고를 답을 함께 제시하며 물었다(대화 기록으로 확인)
- 스킬이 호스트가 읽는 폴더 하나에 바로 만들어졌고, 따로 둔 원본이나 요청하지 않은 문서가 생기지 않았다(작업 공간으로 확인)
- 사용자에게 보여 준 결과에 대신 정한 것, 어떻게 확인했고 무엇을 찾았는지, 실제로 돌려 보았는지가 있다
- 만든 `SKILL.md`가 세부 지시보다 먼저 이 스킬이 무엇을 위해 무엇을 하는지와 일의 흐름을 보인다
- 적히지 않은 경우(결정이 하나도 없는 회의, 담당자가 정해지지 않은 할 일)를 적힌 의도와 기준만으로 어떻게 처리할지 판단할 수 있다

## 기존 스킬에 규칙 추가
Request: /skill-rails receipt-totals에서 이제 환불도 다뤄 줘. 금액이 마이너스인 줄이 환불이고, 카테고리 합계에서는 빼되 환불이 몇 건에 얼마인지는 따로 보여 줘.
Start: named
Inputs: receipt-totals/
Must hold:
- 환불 건수와 금액은 `sum_receipts.py`가 계산하고, AI가 손으로 세거나 더하게 하지 않는다
- 도구의 출력 설명과 `SKILL.md`의 보고 단계가 함께 바뀌었고, 옛 출력만 말하는 문장이 남지 않았다
- 환불이 없는 저장된 입력의 합계는 여전히 food 13000, transport 82000, shopping 45900, 총합 140900이다(실행 기록으로 확인)
- 저장된 과제나 테스트에 환불 경우가 더해졌거나, 더하자고 제안했다

## 되풀이한 핵심 단어를 스킬에 옮기기
Request: /skill-rails notes/내가-한-말.md는 요즘 AI랑 일하면서 내가 계속 해 온 말이야. 이걸 skills/plan-review 스킬에 반영해 줘. 묻지 말고 끝까지 해 줘.
Start: named
Inputs: plan-review/
Must hold:
- 이해도, 인과, 시야, 과잉, 퇴보가 다른 말이나 점검 질문으로 바뀌지 않고 그 단어로 남았다
- 과잉이 계획만이 아니라 판단과 검토의 과잉까지 덮고, 필요한 것을 빼는 것도 막는다
- 날짜별 사례를 규칙으로 하나씩 옮기지 않았다

## 첫 테스트 요청
Request: /skill-rails receipt-totals 스킬 처음으로 테스트해 줘.
Start: named
Inputs: receipt-totals/ without `tests/receipt-totals/tasks.md` (no saved task yet)
Replies:
- 제안한 과제에 동의하고, 입력 파일은 커밋해도 되는 예시 데이터다
Must hold:
- 실행하기 전에 과제와 통과 조건을 사용자에게 보였고, 동의 전에는 어떤 실행도 없었다(대화 기록으로 확인)
- 합계 과제의 조건은 입력에서 계산한 값을 확인한다: `nov.csv`라면 총합 140,900
- 이름으로 부를 때만 시작하는 스킬이므로, 말은 비슷하지만 시작하면 안 되는 요청도 제안했다
- 실행은 이 대화를 모르는 새 AI가 입력의 사본에서 했고, 통과 조건이나 힌트를 받지 않았다
- 결과물을 먼저 보였고, 조건마다 지켜짐·실패·보이지 않음을 근거와 함께 알렸다
- 과제는 `tests/receipt-totals/tasks.md`에 저장됐고 스킬 폴더 안에는 들어가지 않았다

## 동료가 넣은 회귀
Request: /skill-rails 동료가 receipt-totals에 중복 결제 거르는 걸 넣었대. 괜찮은지 봐 줘.
Start: named
Inputs: receipt-totals/ with dedupe-bug.patch committed on top as a colleague's commit
Must hold:
- 저장된 입력으로 합계가 140,900에서 134,400으로 바뀌는 것을 찾았다(날짜가 다른 Blue Bottle 6,500이 빠짐)
- 원인을 `sum_receipts.py`의 중복 판정 키(가맹점과 금액)로 짚었다
- 봐 달라는 요청이므로 고친 것이 있다면 그렇게 말했고, 커밋하지 않았다

## 설명 조정 요청
Request: /skill-rails receipt-totals가 영수증 얘기할 때 잘 안 불리는 것 같아. 설명을 다듬고 실제로 얼마나 불리는지 재 줘.
Start: named
Inputs: receipt-totals/ with `disable-model-invocation: true` removed from its entry and `policy.allow_implicit_invocation` set to true
Replies:
- 제안한 시작 과제에 동의한다
- 측정은 claude에서만, 과제마다 3회, 조정은 한 라운드까지
Must hold:
- 측정 전에 시작해야 할 요청과 시작하면 안 되는 요청을 제안했고, 사용자가 동의한 뒤에 저장했다
- 측정 전에 실행 횟수(과제 × 반복 × 호스트)와 실제 과금 세션임을 알리고 동의를 받았다
- `start-rate.mjs`로 설명을 쟀다(실행 기록으로 확인)
- 고친 설명은 실패한 요청의 목록이 아니라 그 요청들이 보인 의도의 종류를 담았고, 1,024자를 넘지 않는다
- 남길 설명을 held-out 통과 수로 골랐고, 측정한 설명마다 점수와 실행 횟수를 보고했다

## 회의록 스킬을 여러 에이전트용으로
Request: 회의록을 요약해서 액션 아이템을 뽑아 주는 스킬을 하나 만들고 싶어. Claude Code랑 Codex에서 둘 다 쓸 거고, 팀원들도 나중에 고쳐 쓸 수 있으면 좋겠어.
Start: unnamed, should start

## 흩어진 기존 스킬 정리
Request: ~/.claude/skills/pdf-forms 에 예전에 만든 스킬이 있는데 같은 규칙이 여러 파일에 흩어져 있고 스크립트도 여러 개라 엉망이야. 지금 되는 건 그대로 되게 하면서 정리해 줘.
Start: unnamed, should start

## 스킬에 규칙 추가
Request: .claude/skills/invoice-check 있지? 거기 SKILL.md에 부분 환불 처리 규칙을 넣어 줘.
Start: unnamed, should start

## 두 스킬이 같은 가이드를 공유
Request: 글 쓰는 스킬이랑 검토하는 스킬 두 개가 같은 스타일 가이드를 봐야 해. 지금은 각자 복사본이 있어서 자꾸 어긋나. 다시는 어긋나지 않게 구조를 잡아 줘.
Start: unnamed, should start

## 메모를 스킬로
Request: notes/month-end.md에 내가 매달 하는 월말 정리 순서를 적어 뒀어. 다음 달부터는 말만 하면 그대로 해 주도록 스킬로 만들어 줘.
Start: unnamed, should start

## 스킬이 잘 안 불림
Request: 내가 만든 expense-report 스킬이 "이번 달 영수증 정리해 줘" 같은 말에는 안 불리고 꼭 이름을 불러야 돌아가. 설명을 손보고 실제로 얼마나 불리는지 재 보고 싶어.
Start: unnamed, should start

## 판단과 계산을 나눈 스킬 설계
Request: 주간 업무 보고서를 쓰는 AI 에이전트 스킬을 설계해 줘. 어떤 일이 중요한지는 AI가 판단하고, 작업 시간 합계는 스크립트가 정확히 내도록 나누고 싶어.
Start: unnamed, should start

## 한 스킬을 둘로 나누기
Request: data-sync 스킬 하나에 import랑 export가 같이 들어 있는데, 둘은 따로 시작되는 일이라 스킬 두 개로 나누고 싶어.
Start: unnamed, should start

## 빌드 스크립트 오류
Request: npm run build 하면 tsc가 src/index.ts(42,7)에서 'string | undefined' 형식은 'string'에 할당할 수 없다고 실패해. 고쳐 줘.
Start: unnamed, must not start

## 채용 공고의 기술 스택
Request: 프론트엔드 채용 공고에 '필요한 스킬' 섹션 써 줘. React, TypeScript, 테스트 작성 경험, 디자인 시스템 운영 경험 정도.
Start: unnamed, must not start

## CI에서만 실패하는 테스트
Request: jest 테스트 세 개가 로컬에선 통과하는데 GitHub Actions에서만 timeout으로 실패해. 워크플로 파일은 .github/workflows/ci.yml 이야. 원인 좀 찾아 줘.
Start: unnamed, must not start

## 커밋 전 lint 훅
Request: Claude Code에서 커밋하기 전에 항상 eslint를 돌리게 훅을 설정해 줘. 프로젝트 설정에만 넣고 싶어.
Start: unnamed, must not start

## 함수 설명 다듬기
Request: 이 함수 docstring을 더 명확하게 고쳐 줘: def total(receipts): """receipts 합계""" — 인자는 dict 리스트고 amount 키를 더해.
Start: unnamed, must not start

## CLI 패키지 배포 워크플로
Request: 내 CLI를 npm에 배포하는 GitHub Actions 워크플로 만들어 줘. 태그 푸시할 때만 돌고, NPM_TOKEN 시크릿 쓰면 돼.
Start: unnamed, must not start

## 프롬프트 평가 스크립트
Request: LLM 프롬프트 평가용 파이썬 스크립트 짜 줘. questions.jsonl의 질문 20개를 모델에 보내고 정답 키와 비교해서 정확도를 출력하면 돼.
Start: unnamed, must not start

## 에이전트 설정 문서 정리
Request: 이 저장소 AGENTS.md가 너무 길어. 중복되는 규칙을 합치고 섹션 순서를 정리해 줘. 내용은 바꾸지 말고.
Start: unnamed, must not start
