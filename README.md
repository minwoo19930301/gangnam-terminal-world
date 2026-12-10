# 고속터미널 멀티버스

<!-- LIVE-LINK:START -->
<p align="center">
  <a href="https://minwoo19930301.github.io/gangnam-terminal-world/"><img alt="바로 가기: minwoo19930301.github.io/gangnam-terminal-world" src="https://img.shields.io/badge/%E2%96%B6%20%EB%B0%94%EB%A1%9C%20%EA%B0%80%EA%B8%B0-minwoo19930301.github.io%2Fgangnam--terminal--world-ff5a5f?style=for-the-badge"></a>
</p>
<!-- LIVE-LINK:END -->

서울 고속터미널 일대를 1인칭으로 걸어 다닐 수 있게 만든 웹 3D 월드입니다. OpenStreetMap 실측 배치(건물 외곽선·도로·지하철 출구) 위에, 공식 층별 안내와 블로그 후기를 참고해 주요 장소의 내부를 층마다 재현했습니다.


Blender에서는 도시 전경을 열어 건물 외관·도로 선형·표고·거리 배치를 편집할 수 있습니다. **시설 · 모델 라이브러리** 씬에는 매장·호텔·터미널 집기와 공통 부품이 모여 있습니다. [통합 Blender 원본](assets/models/world/gangnam-terminal.blend) · [편집과 게임 반영](assets/models/world/README.md) · [도시 전경](assets/models/world/preview.jpg)

신반포4차·반포르엘·반포센트럴자이(반센자이)는 같은 Blender 파일에 있습니다. 게임에서 **M → 단지명 → 여기로 이동**을 누르면 해당 단지의 보도 카메라 위치에 도착합니다. [아파트 Blender 원본](assets/models/banpo-apartments/banpo-apartments.blend) · [세 단지의 아침·낮·노을·밤](assets/models/banpo-apartments/native-street-views.jpg) · [문주 지도 검색과 모바일 보도 시점](assets/models/banpo-xi-portal/map-search.jpg)

11월 28일에는 걸어서 갈 수 있는 곳을 모두 따라가며 막힌 매장과 계단, 난간 없이 떨어지는 가장자리, 벽 틈을 찾아 고쳤습니다. 11월 30일에는 남은 출구와 계단, 사평대로 북쪽 비탈을 더 고쳤습니다. 12월 7일에는 덱 밑 빈 공간으로 들어가는 길을 막았습니다. [통로·계단 점검과 수정](docs/map-audit/walkway-fixes/README.md)

11월 27일에는 지도에서 공개 장소 2,281개를 열어 낮·밤 네 방향을 확인하고, 호남선 승강기에서 신세계 마켓까지 직접 걸었습니다. [보행·모델 점검 결과](docs/map-audit/overnight-2026-11-27.md) · [장소별 확인표](docs/map-audit/public-directory-2026-11-27.csv)

호남선 12·13번 승차홈에서 파미에스테이션 1번 게이트를 바라보면 오른쪽에 스타벅스가 있습니다. 아웃백 접수대는 파미에 중층에 있습니다. 지도(M)에서 **스벅 호남선** 또는 **아웃백**으로 찾을 수 있습니다. [스타벅스 입구와 반계단](assets/models/honam-gate-coffee/README.md) · [아웃백 중층 입구](assets/models/outback-central/README.md) · [신세계 본관 승강장](docs/map-audit/shinsegae-main-8f-lift.md) · [파미에 주차장 상행·하행](docs/map-audit/famille-parking/README.md)

고투몰에서는 A-008 애니타임의 의류 행거 사이와 A-144 명플라워의 꽃다발 진열대 사이로 들어갈 수 있습니다. 중앙광장 G11 유리문을 지나 계단을 오르면 다이소 4번 출입구로 이어집니다. 지도에서 **다이소 홈웨어**와 **다이소 셀프계산대**를 찾을 수 있습니다. [애니타임](assets/models/gotomall-anytime/README.md) · [명플라워](assets/models/gotomall-myeong/README.md) · [G11 유리문](assets/models/gotomall-g11/README.md) · [홈웨어](assets/models/daiso-homewear/README.md) · [셀프계산대](assets/models/daiso-checkout/README.md)

- 고투몰(강남터미널 지하도상가), 고속터미널역(3·7·9호선)
- 신세계백화점 강남점, JW 메리어트 호텔 서울, 센트럴시티(호남선·파미에스테이션)
- 서울고속버스터미널(경부·영동선)과 3층 꽃시장, 다이소
- 반포쇼핑타운 1~8동, 반포한강공원·세빛섬·반포대교, 사이의 도로들

WASD로 걷고 마우스로 시점을 돌립니다. Shift는 달리기, E는 엘리베이터, M은 지도, F는 비행입니다.

신반포로 고속터미널 버스정류장 옆에 세워 둔 빨간 차에 다가가 F를 누르면 탑니다. W 가속, S 브레이크와 후진, A/D 핸들, Space 핸드브레이크이고, 마우스로 카메라를 돌립니다. 멈춘 뒤 F를 누르면 내려서 다시 걷습니다. 달리는 중에 F를 누르면 차가 스스로 멈춘 뒤 내립니다. 차에서 3.4 m 안에서는 F가 비행 대신 타기로 쓰입니다.

차를 탄 채 구역 경계를 25 m 넘으면 다음 구역을 불러옵니다. 불러오는 데 5초쯤 걸리고, 그 뒤에도 같은 차에 탄 채 같은 자리에서 같은 속도로 이어서 달립니다. 그래서 신반포로, 사평대로, 반포대로, 잠원로를 고속터미널 구역 밖까지 끝에서 끝까지 달릴 수 있습니다. 내린 차는 그 자리에 남고, 같은 탭에서는 새로 불러와도 그 자리에 있습니다. 차로 건물 안 구역에 들어가지는 않습니다. 길 위로 1~2 m 들어온 OSM 건물 외곽선은 차도 경계까지 물려서 차로를 막지 않습니다. 차체 모서리는 작은 원으로 둥글게 처리해서 건물 모서리에 최대 15 cm 정도 겹쳐 보일 수 있습니다. 차로에 서 있는 정차 차량과 중앙 버스정류장은 피해서 지나가야 합니다.

도로의 다른 차들은 플레이어 차를 보고 반응합니다. 앞에 플레이어 차가 서 있으면 2 m쯤 앞에서 멈추고 경적을 한 번 울립니다. 비켜 주지 않으면 몇 초 뒤 왼쪽 차로로 돌아서 지나갑니다. 플레이어가 차 안에 있으면 7초, 내려서 세워 둔 차면 3초를 기다립니다. 플레이어 차로 들이받으면 내 차는 쿵 하고 뒤로 밀리고, 받힌 차는 3.5초 동안 그 자리에 서서 경적을 울린 뒤 다시 출발합니다. 차도에 서 있는 사람 앞에서도 멈춥니다. 반응은 플레이어 주변 70 m 안의 차만 계산합니다. 보행자는 다가오는 차의 앞길에 있으면 옆으로 비켜서고, 차 옆에 있으면 멈춰서 지나가기를 기다립니다. 경적도 녹음 없이 코드로 합성합니다.

Y를 누르면 날씨가 맑음, 비, 눈 순서로 바뀌고 왼쪽 위 안내에 지금 날씨가 나옵니다. 비는 몇 초에 걸쳐 내리기 시작하고, 길은 30초쯤 지나야 다 젖습니다. 젖은 아스팔트와 보도는 어두워지고 물웅덩이에 하늘빛이 비칩니다. 눈은 1분쯤 지나면 바닥에 쌓입니다. 건물 안과 지하에서는 비와 눈이 보이지 않고 바닥도 마른 채입니다. 젖은 길과 눈길에서는 타이어가 덜 붙어서 제동 거리가 길어집니다. 시속 60 km에서 끝까지 브레이크를 밟으면 맑은 날 10 m, 비 오는 날 12 m, 눈길에서 16 m쯤 밀립니다. 해의 위치는 날씨와 상관없이 서울 시각을 따릅니다. 주소에 `?weather=rain` 또는 `?weather=snow`를 붙이면 처음부터 그 날씨로 엽니다.

소리는 처음 키를 누르거나 클릭한 뒤에 납니다. 바깥에서는 먼 차 소리와 바람이 깔리고, 비가 오면 빗소리와 배수구 물소리가 더해집니다. 차 안, 건물 안, 지하에서는 빗소리가 작고 먹먹해집니다. 핸드브레이크나 급제동으로 미끄러지면 타이어 소리가 나고, 벽에 부딪히면 속도만큼 큰 충돌음이 납니다. V는 소리 끄기·켜기, [ 와 ]는 음량입니다. 모든 소리는 녹음 없이 코드로 합성합니다.

하늘은 서울의 현재 날짜와 시각을 따릅니다. 시간 선택기로 아침·낮·노을·밤을 미리 볼 수 있습니다. N은 밤·낮을 전환하고 Shift+N은 서울 실시간으로 돌아갑니다. 아침에는 푸른 하늘에 옅은 금빛이 돌고, 저녁에는 서쪽 지평선이 주황빛을 띱니다. 밤에는 실내 전등과 아파트 창문에 불이 들어오고 가로등 주변 나무에는 잎과 줄기에 빛이 닿습니다. [신반포로와 터미널에서 본 조명 변화](docs/map-audit/terminal-lighting.jpg)

운전 물리, 추격 카메라, 엔진 소리, 비와 눈, 빗소리·도시 소리·타이어·충돌음 합성 코드는 Patrick Sun의 GTA-Times-Square(MIT)를 이 저장소에 맞게 옮긴 것입니다. 원본 저작권 표시와 라이선스 전문은 [LICENSES/GTA-Times-Square-MIT.txt](LICENSES/GTA-Times-Square-MIT.txt)에 있습니다. 원본의 그림·사진·로고는 가져오지 않았습니다.

지도 데이터 © OpenStreetMap contributors (ODbL). 단지 안 녹지와 수목은 Copernicus Sentinel-2와 Meta·WRI의 수관 높이 자료를 가공했습니다. [녹지·수목 자료 출처와 이용 조건](data/research/parcel-cover.md)

개발 메모는 `AGENTS.md`, `docs/PLACE_API.md` 에 있습니다. 로컬 실행: `node tests/serve.mjs 8765` 후 http://127.0.0.1:8765/

## 검사

- `node tests/smoke.mjs --city`: 모든 장소 모듈과 도시를 WebGL 없이 지어 계약(스폰·존·엘리베이터·연결점)을 확인합니다.
- `node tests/drive.mjs`: 운전 물리를 1/120초 단위로 돌려 가속·제동·조향·핸드브레이크와 건물 충돌을 확인합니다. `node tests/drive-browser.mjs`는 실제 페이지에서 키를 눌러 타고 달리고 내린 뒤 `shots/drive/`에 화면을 남깁니다.
- `node tests/traffic-react.mjs`: 다른 차의 반응(멈춤, 줄서기, 돌아가기, 들이받힌 뒤 정지와 경적)과 플레이어 차가 다른 차에 부딪혀 밀려나는지를 페이지 없이 확인합니다. `node tests/traffic-browser.mjs`는 실제 페이지에서 같은 장면과 보행자가 비켜서는 장면을 확인하고 `shots/traffic/`에 화면을 남깁니다.
- `node tests/drive-districts.mjs`: 신반포로를 서쪽으로 달려 고속터미널 구역에서 반포 구역으로 넘어간 뒤에도 같은 차로 계속 달리는지 확인합니다. `node tests/drive-roads.mjs`는 자동 운전으로 주요 도로의 모든 차로를 달려 보고 달릴 수 있는 길이와 막힌 지점을 셉니다(`--legacy`는 1단계 규칙).
- `node tests/weather.mjs`: 날씨 전환과 젖는 속도, 맑음·비·눈의 제동 거리, 실내·지하 판정, 합성 소리 버퍼를 확인합니다. `node tests/weather-browser.mjs`는 실제 페이지에서 Y·V·F를 눌러 비와 눈, 소리, 지하·실내를 확인하고 프레임 시간을 잰 뒤 `shots/weather/`에 화면을 남깁니다.
- `node tests/walk.mjs`: 연결 통로, 엘리베이터 각 층 출입, 스폰, 지하상가 장거리 경로를 실제로 걸어서(경로 탐색) 확인합니다.
- `node tests/shot.mjs --gpu --out shots/x --views "이름:x,y,z,yaw,pitch"`: 1인칭 스크린샷을 찍습니다.
- 디버그: `tests/floormap.mjs`(층 평면 통행 지도), `tests/walls_near.mjs`(어떤 코드가 벽을 세웠는지), `tests/atlas_stats.mjs`(간판 텍스처 사용량).
- `node tests/entry-perf.mjs`는 거리, 호텔 8층, 파미에 1층 주소를 새 브라우저 세션에서 세 번씩 열어 첫 진입 시간을 잽니다.
- 성능: `node tests/perf.mjs [--cpu 4]`(실제 GPU, CPU 감속으로 저사양 흉내), 화면 회귀: `tests/regress_views.txt` 시점을 `shot.mjs`로 찍어 이전 결과와 비교.
- `node tools/boot_time.mjs --runs 3 "" "#/gotomall/B1"`는 주소마다 준비까지 걸린 시간과 장소별로 짓는 시간을 잽니다. 속도를 고칠 때는 `tools/scene_digest.mjs`로 고치기 전후에 짓는 내용이 같은지 비교합니다.

## 저사양 대응

거리에서는 먼 건물의 윤곽을 먼저 보여 주고, 시야에 들어온 가까운 아파트만 상세 모델을 내려받습니다. 실내에서는 현재 층에서 보이는 매장과 집기부터 준비합니다. 먼 아파트의 가는 창틀은 가까워졌을 때 그리고, 건물 안에서는 중간 바닥에 가려진 다른 층의 집기를 건너뜁니다. 지하 실내 칸은 지상에서 멀면 그리지 않고, 깊은 지하에 있을 때는 먼 바깥을 그리지 않습니다. 같은 크기 텍스처는 텍스처 배열로 묶어 드로우콜을 줄였고, 간판 글자는 첫 화면 뒤에 가까운 것부터 채웁니다. 프레임이 떨어지면 렌더 해상도만 자동으로 낮춥니다(HUD에 % 표시). `?q=low`는 MSAA를 끄고 해상도 상한을 낮춥니다(폰·메모리 4GB 이하는 자동).

건물 안 주소로 들어오면 그 건물과 이어진 통로 근처만 남깁니다. 도로와 이웃 건물의 먼 부분은 되도록 짓지 않고 건너뜁니다. 불러오는 동안에는 지역 이름과 진행 막대만 보입니다. 주소에 `?debug`를 붙이면 콘솔 기록과 셰이더 검사가 켜집니다.
