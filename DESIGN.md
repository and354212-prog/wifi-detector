---
name: 와이파이 탐지기
description: 집 안을 걸으며 속도를 재는 측정기. 국토 지형도와 등산 지도의 고도 단면에서 빌린 화면.
colors:
  forest: "#1f4d3a"
  forest-deep: "#153627"
  trail: "#c22d1a"
  contour: "#85501f"
  contour-line: "#c39366"
  water: "#bfe0f2"
  water-ink: "#0b5482"
  low: "#d3ebbf"
  mid: "#ecefac"
  high: "#f1d697"
  peak: "#deb07c"
  paper: "#f4f9f1"
  sheet: "#ffffff"
  ink: "#15251c"
  ink-2: "#3a5646"
typography:
  display:
    fontFamily: "Sanmaek, Nanum Myeongjo, AppleMyungjo, Noto Serif KR, serif"
    fontSize: "clamp(1.8rem, 6.4vw, 2.9rem)"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Sanmaek, Nanum Myeongjo, AppleMyungjo, Noto Serif KR, serif"
    fontSize: "clamp(1.35rem, 4.6vw, 1.9rem)"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Pretendard, Noto Sans KR, Malgun Gothic, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Pretendard, Noto Sans KR, Malgun Gothic, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Pretendard, Noto Sans KR, Malgun Gothic, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
  numeral:
    fontFamily: "Pyogo, Barlow Condensed, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.01em"
rounded:
  sm: "3px"
  md: "6px"
spacing:
  gap: "clamp(1rem, 4vw, 1.5rem)"
  tight: "0.5rem"
  row: "0.7rem"
  section: "1.5rem"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "3.5rem"
    padding: "0 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "3.5rem"
    padding: "0 1.4rem"
  button-secondary-hover:
    backgroundColor: "{colors.low}"
  room-chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "3rem"
    padding: "0.4rem 0.85rem"
  segment:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    height: "3rem"
    padding: "0 1rem"
  segment-checked:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.sheet}"
  tag:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.1rem 0.45rem"
  nav-bar:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.sheet}"
    height: "3.5rem"
  plate:
    backgroundColor: "{colors.sheet}"
---

# Design System: 와이파이 탐지기

## Overview

**Creative North Star: "걸어서 그리는 속도 고도표"**

이 화면은 국토 지형도와 등산 지도에서 글자와 색과 밀도와 고도 단면 하나를 빌렸습니다. 집 안을 걷는 일을 산길을 걷는 일로 옮기고, 속도를 높이로 옮겼습니다. 공유기 옆은 봉우리이고 느린 방은 물 아래입니다. 걷는 동안 붉은 점선이 길을 그리고, 다 걸으면 가장 가파르게 떨어진 곳에 빗금이 쳐집니다.

할 일을 끝내게 하는 도구라서 꾸밈은 고도표 한 장에 모으고 나머지는 물러납니다. 판정은 한 번에 하나만 크게 말합니다. 종이는 납작하고 그림자가 없으며, 깊이는 선으로만 만듭니다.

**Key Characteristics:**

고도 색 다섯 단이 화면 어디서나 같은 속도 구간을 뜻합니다.

제목은 명조, 잰 숫자는 폭이 좁은 표고 숫자, 나머지는 기기의 고딕입니다.

그림자와 카드가 없고 검은 1픽셀 선과 흙색 등고선 줄이 구획을 나눕니다.

걷는 길, 눈금, 삼각점, 빗금, 이중 도곽이 고도표의 어휘입니다.

## Colors

지형도의 고도 채색을 그대로 가져왔습니다. 물은 파랑, 낮은 들은 연두, 중턱은 연노랑, 능선은 살구, 봉우리는 흙빛입니다.

### Primary

숲색 forest는 머리띠와 바닥글, 으뜸 버튼, 고른 요금제 칸의 바탕입니다. 손을 대면 forest-deep으로 짙어집니다.

### Secondary

등산로 빨강 trail은 사람이 실제로 걸은 길의 색입니다. 고도표의 점선과 눈금, 측정이 막혔을 때의 한 줄, 링크에 손이 닿았을 때의 밑줄에만 씁니다.

### Tertiary

고도 색 다섯 단인 water, low, mid, high, peak는 속도 구간의 색입니다. 고도표의 띠, 기록한 방 버튼, 판정 머리의 바탕이 같은 색을 씁니다. 제품 종류 꼬리표도 이 가운데 세 색을 빌립니다. 흙색 contour는 등고선 숫자에, contour-line은 등고선과 줄 사이 구분선과 링크 밑줄에 씁니다. water-ink는 물 위 글자와 초점 테두리의 색입니다.

### Neutral

종이색 paper가 바탕이고 흰 sheet가 고도표와 버튼의 면입니다. 먹색 ink가 글자와 테두리이고 ink-2가 덧붙이는 글입니다.

### Named Rules

**한 눈금 규칙.** 고도 색은 언제나 같은 속도 구간을 뜻합니다. 5 아래는 물, 25 아래는 낮은 들, 100 아래는 중턱, 500 아래는 능선, 그 위는 봉우리입니다. 꾸미려고 이 색을 다른 뜻으로 쓰지 않습니다.

**걸은 길만 붉다 규칙.** 빨강은 측정한 길과 그 길에서 생긴 문제의 색입니다. 강조하고 싶다는 이유로 버튼이나 제목에 쓰지 않습니다.

## Typography

**Display Font:** Sanmaek. 나눔명조 ExtraBold에서 쓰는 글자만 남겨 직접 싣는 제목 글꼴입니다.

**Body Font:** 기기의 고딕. 본문과 버튼과 표가 씁니다.

**Label/Mono Font:** Pyogo. Barlow Condensed SemiBold에서 숫자만 남긴 표고 숫자 글꼴입니다.

지도의 지명은 명조로, 표고는 좁은 숫자로 적는 관습을 따랐습니다. 명조는 묵직하게 한 번 말하고 고딕이 설명합니다.

### Hierarchy

display는 첫 화면의 제목과 판정 머리에 씁니다. headline은 구획 제목입니다. title은 질문과 단계 제목에 쓰는 굵은 고딕입니다. body는 본문이고 한 줄은 34자 안팎에서 끊습니다. label은 버튼과 요금제 칸과 표 머리입니다. numeral은 지금 속도를 보여 주는 큰 숫자이고, 같은 글꼴이 작은 크기로 등고선 숫자와 삼각점 값과 표의 숫자에 들어갑니다.

### Named Rules

**잰 숫자는 표고 글꼴 규칙.** 측정값과 세어 얻은 숫자는 모두 Pyogo로 적고 자릿수 폭을 맞춥니다. 문장 속에 섞인 숫자는 고딕 그대로 둡니다.

**명조는 제목뿐 규칙.** 명조는 display와 headline에만 씁니다. 본문이나 버튼에 쓰지 않습니다.

## Layout

휴대폰 한 손이 기준입니다. 첫 화면은 제목, 한 문단, 재기 시작 버튼, 고도표가 세로로 이어집니다. 화면 폭이 60rem을 넘으면 글과 버튼이 왼쪽 26rem 기둥에 서고 고도표가 오른쪽을 채웁니다. 본문 폭은 68rem을 넘지 않습니다.

걷는 동안에는 설명이 물러나고 지금 속도, 고도표, 방 이름 버튼만 남습니다. 판정이 나오면 판정 머리가 고도표보다 먼저 옵니다.

순위 표는 폭이 48rem 아래로 내려가면 종류와 세대와 지난주 대비 칸을 접어 이름 아래 한 줄로 옮깁니다.

**판정이 먼저 규칙.** 측정이 끝난 화면의 맨 위는 언제나 한 문장 판정입니다. 그림과 목록은 그 아래에 옵니다.

## Elevation & Depth

그림자를 쓰지 않습니다. 종이 지도처럼 납작하고, 깊이는 선과 바탕색의 차이로만 만듭니다. 구획은 먹색 1픽셀 선으로 열고 흙색 등고선 줄로 행을 나눕니다. 고도표는 1픽셀 테두리 밖 3픽셀 자리에 테두리를 한 번 더 둘러 지도의 이중 도곽을 만듭니다.

**납작한 종이 규칙.** 떠 있는 면이 없습니다. 눌린 느낌은 버튼이 1픽셀 내려가는 것으로만 줍니다.

## Shapes

모서리는 거의 각집니다. 버튼과 방 이름 버튼과 요금제 칸은 6픽셀, 꼬리표는 3픽셀로 살짝만 굴립니다. 고도표와 판정 머리와 표는 굴리지 않습니다. 손이 닿는 것은 모두 먹색 1픽셀 테두리를 가집니다. 재는 중인 버튼과 누를 수 없는 버튼은 테두리가 점선으로 바뀝니다.

## Components

### Buttons

으뜸 버튼은 숲색 바탕에 흰 글자이고 높이 3.5rem입니다. 한 화면에 하나만 둡니다. 버금 버튼은 흰 바탕에 먹색 테두리이고 손을 대면 낮은 들 색이 됩니다. 작은 버튼은 높이 2.75rem입니다.

### Chips

방 이름 버튼은 높이 3rem의 흰 버튼입니다. 그 방을 기록하면 잰 값이 표고 숫자로 붙고 바탕이 그 속도의 고도 색으로 바뀝니다. 재는 동안에는 테두리가 점선이 됩니다. 제품 종류 꼬리표는 테두리가 있는 작은 딱지이고 메시는 낮은 들, 증폭기는 중턱, 공유기는 능선 색입니다.

### Cards / Containers

카드가 없습니다. 목록은 위에 먹색 선 하나를 긋고 행마다 등고선 줄로 나눕니다. 판정 머리는 화면 폭을 다 쓰는 고도 색 띠이고 가장 느린 방의 색을 그대로 칠합니다.

### Inputs / Fields

요금제는 서로 붙은 칸 네 개에서 하나를 고릅니다. 고른 칸은 숲색으로 채웁니다. 초점 테두리는 물색 3픽셀입니다.

### Navigation

머리띠는 숲색 바탕에 명조 이름과 고딕 메뉴 셋입니다. 지금 있는 쪽은 능선 색 3픽셀 밑줄로 표시합니다.

### 속도 고도표

이 화면의 서명입니다. 세로축은 1에서 1200메가까지의 로그 눈금이고 다섯 고도 색 띠가 깔립니다. 5, 25, 100, 500에 등고선과 표고 숫자가 놓입니다. 걷는 길은 붉은 점선으로 그려지고 똑딱 소리 한 번마다 길 위에 눈금 하나가 찍힙니다. 방을 기록하면 삼각점이 떨어져 박히고 방 이름과 값이 붙습니다. 판정이 나오면 가장 가파르게 떨어진 구간에 빗금 삼각형이 쳐지고, 요금제를 고르면 그 속도에 가는 점선이 그어집니다. 움직임을 줄이도록 설정한 기기에서는 삼각점이 떨어지지 않고 바로 놓입니다.

## Do's and Don'ts

### Do:

고도 색을 쓸 때는 한 눈금 규칙의 구간을 지킵니다.

판정은 한 번에 하나만, 고도 색을 흐리지 않고 꽉 채운 띠로 말합니다.

소리와 눈금은 같은 박자로 냅니다. 소리를 꺼도 눈금은 찍힙니다.

숫자 옆에는 그 숫자가 어디서 왔는지를 적습니다. AI 추천에는 출처 GenRank.com과 측정 주를, 어림한 규격에는 어림이라고 적습니다.

누르는 것은 높이 2.75rem 아래로 내리지 않습니다.

### Don't:

그림자, 그라데이션, 유리 효과, 카드 속 카드를 쓰지 않습니다.

고도표 말고 다른 곳에 지도 장식을 흩뿌리지 않습니다. 나침반이나 축척 막대 같은 소품을 꾸밈으로 얹지 않습니다.

AI가 많이 부른 순서를 품질이나 판매 순위처럼 보이게 꾸미지 않습니다. 왕관, 메달, 별점을 쓰지 않습니다.

빨강을 강조색으로 쓰지 않습니다.

제목 위에 작은 꼬리말을 얹지 않습니다.
