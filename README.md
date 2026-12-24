# 와이파이 탐지기

집 안을 걸으며 휴대폰이 실제로 받는 속도를 재서, AI가 권한 공유기 가운데 내 집 문제를 고치는 것만 남기는 측정기입니다. GenRank.com 개발·영상 공모전 2027 개발 트랙 출품작입니다.

바로 쓰기: https://and354212-prog.github.io/wifi-detector/

## 누가 언제 여나

작은방에서 영상이 끊겨 AI가 권한 공유기를 장바구니에 담아 둔 사람이 결제하기 전에 엽니다. 공유기 옆에서 시작해 느린 방까지 걸으면 속도가 똑딱 소리와 고도표로 그려지고, 다 걸으면 느린 까닭이 자리인지 공유기인지 랜선인지 판정이 나옵니다. 판정에 따라 AI 서비스 여섯 곳이 부른 공유기와 메시와 증폭기 가운데 그 까닭을 고치는 종류만 남습니다. 사지 않아도 되는 집에는 사지 않아도 된다고 말합니다.

## 어떻게 재나

Cloudflare가 공개한 속도 측정 지점 speed.cloudflare.com 에서 파일을 내려받는 시간을 잽니다. 걷는 동안에는 작은 파일을 0.5초마다 받고, 방 이름을 누르면 네 줄기로 3초쯤 받아 그 자리 값을 기록합니다. 브라우저로 잰 간이값이라 판정은 공유기 옆과 먼 방의 비율을 주로 봅니다. 통신사가 속도를 보장하는 기준은 유선 측정이고 이 도구의 값으로 보상을 청할 수는 없습니다. 자세한 내용은 사이트의 재는 법 페이지에 있습니다.

## 실행

Node.js 20.12 이상과 Python 3이 있으면 됩니다.

```
npm ci
pip install fonttools brotli
npm test
npm run sample
npm start
```

npm run sample 은 키 없이 화면을 볼 수 있게 견본 자료로 사이트를 만듭니다. 견본 자료의 순위와 질문은 GenRank.com 공개 페이지에서 옮겼고 답변 문장은 화면 시험용으로 지은 것이며, 화면 맨 위에 견본이라고 표시됩니다. npm start 뒤에 http://localhost:8080 을 엽니다.

실제 자료로 만들려면 키를 환경 변수로만 넣습니다. 키는 저장소와 화면 어디에도 적지 않습니다.

```
GENRANK_API_KEY=grk_... npm run collect
npm run build
```

## 쓰는 GenRank.com API

모두 API v2의 GET 경로이고 language=ko 입니다.

/runs 는 끝난 측정 주를 확인합니다.

/categories/{key}/rankings 는 공유기 및 네트워크 기기와 인터넷 및 IPTV 카테고리에서 많이 불린 순서를 받습니다.

/categories/{key}/matrix 는 이름마다 AI 서비스별로 말한 답과 물은 답의 수를 받습니다.

/categories/{key}/questions 는 카테고리의 질문 목록을 받습니다.

/categories/{key}/citations 는 답이 인용한 곳을 받습니다.

/questions/{slug}/results 는 질문마다 AI 답변 원문과 답에 나온 이름을 받습니다.

## 자료 갱신

GitHub Actions가 한국 시간 월요일 06시마다 새 측정 주가 끝났는지 확인하고, 끝났으면 받아서 data 폴더에 저장한 뒤 사이트를 다시 만들어 GitHub Pages에 올립니다. 일요일은 측정일이라 API 한도가 낮아 월요일에 돕니다. 키는 저장소 Secrets의 GENRANK_API_KEY 에 있습니다. API가 답하지 않거나 한도에 닿으면 저장해 둔 지난 자료로 만들고, 화면에는 어느 주의 자료인지 적습니다.

## 구조

scripts/collect.mjs 는 API에서 받아 data 폴더에 저장합니다.

scripts/lib/model.mjs 는 저장한 응답을 화면이 쓰는 모양으로 묶고 답변 원문을 세는 규칙을 가집니다.

scripts/build.mjs 는 첫 화면과 카테고리, 브랜드, 질문 페이지를 dist 폴더에 정적으로 만들고 사이트맵과 미리보기 그림을 만듭니다.

src/assets/engine.js 는 측정 엔진입니다.

src/assets/diagnose.js 는 판정 규칙입니다. 브라우저와 시험이 같은 파일을 씁니다.

src/assets/app.js 는 첫 화면의 측정 도구입니다.

src/templates 는 페이지 틀입니다.

own/specs.json 은 제조사 페이지로 확인한 공유기 규격을 적는 곳입니다. 여기에 없는 제품의 종류와 와이파이 세대는 제품 이름으로 어림한 것이고 화면에 그렇게 표시됩니다.

## 판정 규칙

500메가 이상 상품인데 공유기 옆이 80에서 100메가 사이면 100메가 규격에 묶인 것으로 봅니다. 가장 느린 방이 25메가 이상이면 사지 않아도 된다고 봅니다. 공유기 옆이 50메가 이상인데 가장 느린 방이 그 35퍼센트에 못 미치면 자리 문제로 봅니다. 그 밖에 느린 방이 있으면 들어오는 선이나 공유기 문제로 봅니다. 25메가는 유튜브의 4K 권장 속도 20메가에 여유를 둔 값입니다.

## 출처와 자료

AI 추천 순위와 답변의 출처는 GenRank.com 입니다. AI가 많이 부른 순서이고 품질이나 판매 순위가 아닙니다. 이 프로젝트는 GenRank.com의 보증을 받지 않은 독립 작품입니다.

인터넷 요금은 통신 3사 인터넷 단독 3년 약정 기준 100메가 22,000원, 500메가 33,000원, 1기가 38,500원을 썼습니다. 최저 보장 속도가 가입 속도의 절반이라는 기준은 2021년 7월 과학기술정보통신부와 방송통신위원회의 개선안을 따랐습니다. 영상 권장 속도는 유튜브 고객센터의 시스템 요구사항을 따랐습니다.

## 오픈소스

| 이름 | 주소 | 라이선스 | 쓴 곳 | 직접 만든 부분 |
|---|---|---|---|---|
| 나눔명조 | https://github.com/google/fonts/tree/main/ofl/nanummyeongjo | SIL OFL 1.1 | 제목 글꼴. 쓰는 글자만 남기고 이름을 바꿔 실음 | 글자를 뽑는 빌드 단계 |
| 나눔고딕 | https://github.com/google/fonts/tree/main/ofl/nanumgothic | SIL OFL 1.1 | 미리보기 그림의 본문 글자 | 미리보기 그림 도안 |
| Barlow Condensed | https://github.com/google/fonts/tree/main/ofl/barlowcondensed | SIL OFL 1.1 | 숫자 글꼴 | 없음 |
| resvg-js | https://github.com/yisibl/resvg-js | MPL-2.0 | 빌드할 때 미리보기 그림을 PNG로 만듦 | 없음 |
| fontTools | https://github.com/fonttools/fonttools | MIT | 빌드할 때 글꼴을 줄임 | 없음 |

측정 엔진, 판정 규칙, 고도표, 소리, 수집과 빌드 스크립트, 화면과 문구는 이 저장소에서 새로 쓴 것입니다. 화면에서 불러오는 바깥 라이브러리는 없습니다.

## AI 활용 내역

아이디어 후보 조사와 코드, 문구, 디자인은 Claude와 함께 만들었고 대부분을 Claude가 썼습니다. 어느 안으로 갈지, 누구를 위한 도구인지, 만드는 방식은 출품자가 정했습니다. 디자인 방향은 Impeccable 스킬의 절차로 정했습니다.

## 라이선스

코드는 MIT 라이선스입니다. 글꼴은 각 글꼴의 라이선스를 따르며 fonts-src 폴더에 원문이 있습니다.
