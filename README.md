# 레스트리 요양원 운영 컨설팅 — 상담 예약 (Restree)

요양원 운영 컨설팅 상담을 신청하는 웹앱입니다. `index.html` 단일 파일로 동작하며 GitHub Pages로 서비스됩니다.

- 접속 주소: https://erp.restreeco.kr/ (구 주소 https://restreeco.github.io/restree-reservation/ 는 새 주소로 자동 이동)
- 휴대폰에서 주소를 연 뒤 브라우저 메뉴 → 「홈 화면에 추가」로 앱처럼 설치할 수 있습니다.
- 관리자 화면: 앱 오른쪽 위 [관리자] → 비밀번호 `1560`

## 이 저장소는 비봉골든케어와 분리되어 있습니다

| 구분 | 비봉골든케어재활요양원 | 레스트리 |
| --- | --- | --- |
| GitHub 저장소 | `restreeco/bibong-reservation` | `restreeco/restree-reservation` (이 저장소) |
| 접속 주소 | https://restreeco.github.io/bibong-reservation/ | https://erp.restreeco.kr/ |
| 구글 시트 | 비봉골든케어_면회외출예약 (`bbgc8700@gmail.com`) | 레스트리_요양원상담예약 (`restreeco@gmail.com`) |
| Apps Script | `bibong-reservation-apps-script.gs` (케어포 연동 포함) | `restree-reservation-apps-script.gs` (케어포 연동 없음) |

## 예약이 접수되면 (레스트리)

1. 구글 시트 「레스트리_요양원상담예약」의 '상담예약' 탭에 저장
2. `restreeco@gmail.com`으로 접수 안내 메일 발송
3. `restreeco@gmail.com`의 구글 캘린더에 상담 일정(1시간) 자동 등록
   - 제목: `[레스트리 상담] A타입 · ○○요양원 (김영희)`
   - 본문: 접수번호·상담유형·진행방식·기관명·신청자/직책·연락처·지역·금액·상세 문의
   - 시트 18번째 열(캘린더이벤트ID)에 이벤트 ID 저장, 예약을 '취소'로 바꾸면 캘린더 일정도 삭제

## 구글 시트 연동 방법

1. 앱에서 [관리자] → 비밀번호 `1560` → [구글 시트 연동]
2. Apps Script 웹 앱 주소(`https://script.google.com/macros/s/.../exec`)를 붙여넣고 [저장] → [연결 테스트]

웹 앱 주소를 넣기 전에는 예약 내역이 그 기기의 브라우저(localStorage)에만 저장됩니다.
