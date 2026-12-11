# 보행자·방문객

거리를 걷는 사람(`js/pedestrians.js`)과 장소 모듈이 세운 사람(`K.person`, `js/visitors.js`)이 쓰는 모델입니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.

`node tools/bake_people.mjs`가 GTA-Times-Square 저장소의 보행자 18명을 굽습니다(`--src`로 원본 저장소 위치를 줍니다). 결과는 아래와 같습니다.

- `people.bin`: 사람마다 가까운 메시(1,600~1,800 삼각형)와 먼 메시(360~460 삼각형), 그리고 모두가 함께 쓰는 동작입니다. 동작은 걷기 24프레임, 서 있기 64프레임, 앉기 4프레임이고 22개 뼈의 3×4 행렬입니다.
- `people.json`: 사람마다 성별, 머리 모양, 상의 종류, 원본의 역할별 색, 키를 적은 목록입니다.
- `p<번호>.png`: 256 px 텍스처입니다. 피부는 칠한 색 그대로이고, 옷과 머리는 회색 명암입니다.

게임(`js/crowd.js`)은 모든 사람을 GPU에서 스키닝하고 사람마다 색을 따로 줍니다. 피부는 칠한 피부색에 배수를 곱하고, 옷과 머리는 명암에 색을 곱합니다. 색은 `js/people-look.js`가 정합니다.

## 반포 보행자 겨울 옷차림

거리 보행자에는 같은 뼈대의 **Blender 실루엣 변형**을 적용합니다. 짧고 각진 숏패딩, 종아리 쪽으로 떨어지는 롱패딩·울코트, 여유 있는 일자 데님·슬랙스를 구분합니다. 가까운 거리에서는 패딩 봉제선·코트 라펠을 표시하고 기존 얼굴, 헤어, 신발, 가방, 걷기·대기 동작은 유지합니다. 장소에 배치한 직원·손님과 차량 안 운전자는 기존 모델을 사용합니다.

- 편집 원본: [seoul-wardrobe.blend](seoul-wardrobe.blend). 다시 만들려면 `blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/blender_seoul_wardrobe.py -- --blend assets/models/people/seoul-wardrobe.blend`를 실행합니다. Blender에서 기존과 새 실루엣은 각 오브젝트의 `Original rest geometry` / `Banpo winter fit` 셰이프 키로 확인합니다. 계속 만들 때는 같은 스크립트의 `FITS` 및 `sculpt`를 수정합니다.
- 배포 파일: `seoul-wardrobe.bin` (18종의 근·원거리 위치 차이와 법선, 원본을 덮지 않음). `people.bin`의 인덱스·UV·본 가중치 그대로라 인스턴스의 재질·드로 호출 수는 같습니다. `people.bin`을 다시 굽는 경우 이 파일도 같은 버전에서 다시 생성합니다.
- 옷차림 조합과 색은 `js/seoul-wardrobe.js`에서 정합니다. 특정 사람의 사진이나 실제 상표, 화보 텍스처를 복사하지 않았습니다. 참고: [Young Chul Kim의 서울 패션위크 사진](https://www.vogue.com/slideshow/the-best-street-style-photos-from-the-fall-2026-shows-in-seoul), [Matin Kim 룩북](https://www.igds.org/fileadmin/uploads/igds/Documents/Events/2025/WDSS_2025/Matin_Kim_Brand_Introduction_EN_KR.pdf#page=71). 실제 착용 빈도에 대한 통계가 아닌 디자인 참고입니다.
- 테스트: `node tests/seoul-wardrobe.mjs`, `node tests/people-look.mjs`, `node tests/seoul-wardrobe-browser.mjs` (설치한 Chrome 또는 `GANGNAM_BROWSER`로 Chromium 경로 지정).
