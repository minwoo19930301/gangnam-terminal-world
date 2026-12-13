# 반포 고급차 두 종류

- `executive` — 약 5.28 m 차체, 3.18 m 휠베이스의 롱보닛 플래그십 세단. 흰색·검정·은색 등 기존 서울 도색 팔레트를 사용하며, 전면에 교차 격자와 얇은 이중 주간주행등, 14스포크 휠을 둔다.
- `grandSuv` — 약 4.94 m 차체, 2.955 m 휠베이스의 대형 SUV. 더 높은 숄더, 짧은 앞 오버행, 넓은 수평 그릴과 10스포크 휠로 세단과 구분된다.
- 실차 비교치는 [제네시스 G90 제원](https://www.genesis.com/kr/ko/models/g90)과 [GV80 차량 제원](https://ownersmanual.genesis.com/full_webhelp/JX/2025/ko_KR/idc9efbe01e13.html). 로고·텍스처·제조사 모델을 사용하지 않은 창작 차종이며 복제 모델이 아니다.
- 주행 승용차의 목표 확률은 세단 6%, 대형 SUV 5%. 미도 306·307동 지상 코트의 새 주차 차량 중 세단 11%, 대형 SUV 9%. 실제 비율 조사치가 아니라 연출값이다. 파미에 주차장 2층 북쪽의 깊이 6.8 m 칸에도 두 차를 배치했다. 기존 택시·버스·차량 수·플레이어 시작 차량은 바꾸지 않는다.

## Blender와 브라우저 연결

`assets/models/fleet/banpo-luxury-workshop.blend`에 편집 가능한 전체 조립 형상과 별도 소재, 그리고 숨겨진 Authoring masters 컬렉션(LODs의 그릴 메시와 숄더·보닛 제어 곡선)이 있다. 실제 게임 차체는 기존 엔진 로프트가 조립한다. Blender에서 생성한 곡선이 세로 구간별 폭·숄더·보닛 높이를 바꾸고, 그릴 메시도 기존 범퍼 곡면/trim 배치에 투영되므로 그릴 부품 전용 draw call, GLB 파일 다운로드 또는 별도 로더는 없다. 새 차종 두 종류의 인스턴스 배치는 추가된다. 게임의 미러·측면 유리·실내·회전 휠·램프·한글 번호판 및 LOD는 기존 시스템을 재사용한다. 일반 차종 로프트의 MIT 출처는 `LICENSES/GTA-Times-Square-MIT.txt` 참고.

1. `tools/model_luxury_coachwork.py`의 Bezier 제어점과 그릴 패널을 수정한다.
2. `node tools/build_luxury_workshop.mjs [선택: /path/preview.png]` (Blender 4.3에서 검증)으로 게임용 메시와 작업 원본을 다시 만든다.
3. `node tests/car-bodies.mjs`, `node tests/fleet-regressions.mjs`, `node tests/luxury-traffic-browser.mjs`로 치수·배치·인스턴싱을 점검한다. 시스템 Chromium을 쓰려면 마지막 명령 앞에 `CHROMIUM_EXECUTABLE`을 설정할 수 있다.

## 승용차 라인업: 실루엣 10종

기본 세단·SUV·해치백, 플래그십 세단·그랜드 SUV에 다음 5종을 더했다. 같은 차체인 택시 2종이나 색상 변형은 이 수에 포함하지 않는다. 버스·승합차·트럭은 기존 모델을 유지한다.

| 차체 | 다른 실루엣과 전면 형상 | 바깥 차체 길이·높이 (약) |
|---|---|---|
| 스포츠 패스트백 | 낮은 지붕에서 뒤로 길게 떨어지는 유리, 넓은 뒤 펜더, 갈라진 흡기구 | 4.85 m · 1.39 m |
| 도심형 전기차 | 짧고 각진 오버행, 높고 조밀한 실내, 닫힌 픽셀 패널 | 3.63 m · 1.59 m |
| 박스형 SUV | 1.91 m 지붕, 세워 놓은 앞유리와 테일, 수직 그릴, 루프 레일 | 4.80 m · 1.91 m |
| 패밀리 MPV | 3열 실내, 긴 높이의 평평한 지붕, 뒷문 슬라이드 레일 | 5.11 m · 1.82 m |
| 투어링 왜건 | 세단과 비슷한 차고, 뒤까지 늘어난 루프와 화물칸, 나뉜 전면 그릴 | 4.89 m · 1.49 m |

파미에 주차장 2층 구역의 기존 북쪽 주차면 일곱 칸에서 각 추가 차종을 하나씩 볼 수 있다. 통로·장애인 전용칸·기존 탑승차는 손대지 않았다. 차종 배합은 한국 거리 연출값으로, 기존 플래그십·그랜드 SUV 비중은 도로에서 그대로 두고, 다섯 새 몸체를 도로 승용차의 23%에 배정했다. 실제 조사 점유율이 아니다.

Blend 원본에 기본 차체까지 합쳐 총 10개 완성 차량 컬렉션과 7개 Blender 제어 곡선·그릴 메시를 담았다. 게임에서 로드하는 것은 가벼운 메시 데이터와 곡선이다. 화면 가까운 곳에서 약 6,500–7,400 삼각형(차체만), 30 m 밖 약 2,900–3,250, 110 m 밖 약 700–1,000(휠 합침)이다. 차종별 인스턴스 배치는 늘지만 180대 상한과 LOD는 그대로다.

Blender 연락판용 렌더는 `node tools/build_luxury_workshop.mjs --contacts shots/ten-body`로 뽑는다.

## 차종별 실제 외장 디테일

가까이서 같은 회색으로 보더라도 전후면을 구분할 수 있도록 10종의 램프 형상과 휠 도면을 분리했다. 플래그십의 이중 램프·터빈형 휠, 도심형 EV의 픽셀 램프·막힌 공기흡입구·공력 휠, 박스형 SUV의 십자형 램프·스키드 플레이트·사이드 스텝, 패밀리 MPV의 전폭 상단 램프·높은 수직 램프·뒷문 레일을 비롯해 렌즈, 번호판 포켓, 범퍼 하단, 측면 몰딩의 형상을 차종별로 다르게 했다. 전기차에는 장식용 배기구를 달지 않았다.

[제네시스 G90](https://newsroom.genesis.com/genesis-unveils-exterior-images-of-the-g90/), [현대 아이오닉 5](https://www.hyundai.com/worldwide/en/eco/ioniq5/design), [현대 스타리아](https://www.hyundai.com/worldwide/en/newsroom/detail/0000000545)의 디자인 언어를 비교 참고했으며, 실제 차량이나 상표를 복제하지 않았다. 램프의 입체 경로와 휠·범퍼 부품은 게임과 동일한 곡면에서 생성되어 편집용 Blender 조립본에 담긴다. 한글 번호판, 주야간 램프, 기존 페인트 팔레트, 인스턴싱과 거리별 LOD는 유지한다. 검증: `node tests/car-exterior.mjs`.

### 플래그십 세단 측면

[제네시스 외장·편의 사양](https://www.genesis.com/kr/ko/support/pr-center/detail.html?seq=0000000331)과 [2024 G90 매뉴얼의 앞 펜더 방향지시등](https://www.genesis.com/content/dam/genesis-web-eu/site/document/global/owners-manuals/en/owner-manual_2024_g90_en.pdf#page=15)을 참고했다. 네 문에 차체 곡면을 따르는 매립형 손잡이를, 앞바퀴 뒤 양쪽에는 얇은 이중 렌즈를 만들었다. 길이·높이는 게임 차체에 맞춘 창작값이며 손잡이 돌출 애니메이션이나 방향지시등 점멸은 구현하지 않았다. 새 모델 로더나 드로우 배치를 추가하지 않고 기존 차체·트림 배치를 쓴다.
