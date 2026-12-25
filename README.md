# CAD 자격증 실기 연습

**한국폴리텍대학 광주캠퍼스 기계시스템과** 수업용 자료입니다.
원문 규격 자료와 **실제 CAD 프로그램 실행 화면**을 나란히 보면서 시험용 템플릿을 만들고, 과년도 문제의 3D 모델과 2D 답안 도면을 익힙니다.

[![1장 AutoCAD 시험용 템플릿 만들기 화면: 왼쪽은 규격, 오른쪽은 실제 실행 캡처](docs/img/overview.jpg)](https://kgh-dac.github.io/cad-practice/)

## 바로 사용하기

| 웹에서 열기 | 휴대전화로 열기 |
| --- | --- |
| <https://kgh-dac.github.io/cad-practice/> | <img src="docs/img/qr.png" width="140" alt="CAD 자격증 실기 연습 QR코드"> |

설치할 것 없이 브라우저에서 바로 열립니다. 캡처와 도면을 크게 볼 수 있는 PC를 권합니다.

## 배우는 내용

| 장 | 내용 | 바로가기 |
| --- | --- | --- |
| 1장. AutoCAD 시험용 템플릿 만들기 | 규격 원문과 AutoCAD 2026 한글판 실제 캡처로 따라 하기 | [열기](https://kgh-dac.github.io/cad-practice/01-autocad-template/) |
| 2장. NX Drafting 시험 도면 만들기 | 시트 설정 → 투상도 → 단면도 → 치수·공차·표면거칠기 → 출력 | 준비 중 |
| 3장. 기계요소설계 연습 모델 | 과년도 9과제의 문제도면 → 3D 모델 → 검토 → KS 규격 2D 답안 도면 | [열기](https://kgh-dac.github.io/cad-practice/03-freecad-answers/) |

### 1장 진행 순서

새 도면 작성 → 도면 한계 설정 → 도면층 만들기 → 문자 스타일 → 치수 스타일 → 윤곽선·센터마크 → 표제란·부품란 → 주서 기입 → 다듬질(표면거칠기) 기호 → 인쇄하기 → 완성 확인 → 전체 과정 요약

### 3장 과제

| 번호 | 과제 | 번호 | 과제 | 번호 | 과제 |
| --- | --- | --- | --- | --- | --- |
| M1 | 크랭크(편심축) 유닛 | M4 | V벨트 전동장치 | M7 | 동력전달장치 |
| M2 | V벨트·기어 전동장치 | M5 | 탁상 그라인더 | M8 | 드릴 지그 |
| M3 | 스프로킷·기어 전동장치 | M6 | 아이들 장치 | M9 | V블록 드릴 지그 |

문제도면에서 선을 클릭하면 길이가 나오고, **Ctrl+클릭**으로 두 번째 선을 고르면 두 선 사이 거리가 나옵니다.

[![3장 M1 크랭크 유닛 문제도면 화면](docs/img/chapter3.jpg)](https://kgh-dac.github.io/cad-practice/03-freecad-answers/)

## 폴더 구성

| 폴더 | 내용 |
| --- | --- |
| `docs/01-autocad-template/` | 1장. 단계 내용(원문·규격표·실행 방법·캡처)은 `steps.json`에서 고칩니다. |
| `docs/03-freecad-answers/` | 3장. 문제도면, 3D 모델 그림, 2D 답안 도면 |
| `docs/assets/` | 공통 화면 코드와 스타일 |
| `docs/img/` | README용 화면 캡처와 QR코드 |
