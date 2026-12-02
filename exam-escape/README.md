# 시험지 탈출

기말 이틀 전, 공부를 하나도 안 해서 시험지를 훔쳤다. 경비원과 야간 당직 선생님을 피해 후문까지 탈출하는 횡스크롤 게임.
(대학교 동아리 대회 제출용)

## 실행 방법 (VS Code)
1. VS Code에서 이 폴더를 연다. (`파일 > 폴더 열기`)
2. 확장 프로그램 **Live Server**를 설치한다. (폴더를 열면 추천 알림이 뜬다)
3. `index.html`을 우클릭 → **Open with Live Server**
   - 서버 없이 `index.html`을 더블클릭해서 열어도 동작한다.

## GitHub에 올리기
```bash
git init
git add .
git commit -m "시험지 탈출 첫 버전"
git branch -M main
git remote add origin https://github.com/<아이디>/<저장소이름>.git
git push -u origin main
```

## GitHub Pages로 배포 (링크로 플레이)
저장소 → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `(root)` → Save  
잠시 뒤 `https://<아이디>.github.io/<저장소이름>/` 에서 플레이할 수 있다. 모바일에서도 같은 링크로 접속하면 된다.

## 폴더 구조
| 파일 | 내용 |
|---|---|
| `index.html` | 화면 틀 (캔버스, 터치 버튼) |
| `style.css` | 시작 화면·버튼·스토리 글자 스타일 |
| `game.js` | 게임 전체 로직 |
| `assets/` | 이미지 넣는 곳 (`teacher.png` = 당직 선생님 얼굴) |

## 자주 고치는 곳 (`game.js`)
- `TEACHER_IMG` : 당직 선생님 얼굴 이미지 경로. 정사각형 PNG 권장.
- `SG` : 구간 데이터. `w`(길이), `g`(경비원 수), `t`(당직 선생님 수), `doors`(숨는 곳 위치), `lbs`(숨는 곳 이름), `end`(출구 위치·문구)
- `L1`, `E` : 시작 스토리, 엔딩 스토리 문장
- `upd()` 안의 `230`(플레이어 속도), `e.sp`(적 속도 — `load()`), 시야 범위 `200`(경비)·`230`(선생님)
- `RD`, `startAtk()` : 공격 장면의 한 번 길이, 공격 횟수

## 조작
- PC: ← → 또는 A D 이동, 스페이스바 상호작용(숨기·층 이동), 공격 장면에서는 ← → / A D로 칸 이동
- 모바일: 왼쪽 ◀ ▶ 꾹 누르기, 오른쪽 상호작용 버튼, 공격 장면에서는 화면 좌우 터치

## 참고
- 랭킹과 "첫 플레이 여부"는 브라우저 `localStorage`에 저장되어 기기마다 따로 기록된다.
