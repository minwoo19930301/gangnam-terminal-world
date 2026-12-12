# 보행자·방문객 모델 출처

이 폴더의 파일(`people.json`, `people.bin`, `p*.png` 18장)은 `node tools/bake_people.mjs`가 Patrick Sun의 GTA-Times-Square 저장소 `public/assets/characters/ped*.glb`에서 만든 것입니다(원본 커밋 46247fd, 2026-11-30). 원본 파일은 이 저장소에 복사하지 않았습니다.

## 모델과 텍스처

- 원본 저장소의 CREDITS.md 자산 목록에 이 모델들이 `makehuman-base-mesh` 한 줄로 올라 있습니다.
  - 출처: MakeHuman (http://www.makehumancommunity.org/), MPFB 2.0.18을 거쳐 만듦
  - 라이선스: CC0 1.0
- 원본 저장소가 MakeHuman 기본 메시를 Blender로 뼈대에 맞추고 옷을 입히고 256 px 텍스처를 칠했습니다.
- 가져온 사람은 원본 번호 6, 10, 11, 14, 16, 22, 38, 40, 41, 43, 56, 58, 62, 66, 67, 68, 69, 74의 18명입니다. 파일 이름 `p<번호>.png`가 원본 번호입니다.
- 바꾼 점
  - 손가락을 편하게 구부린 채 손에 붙였습니다.
  - 정점마다 피부, 머리, 상의, 하의, 신발, 소품, 가방 역할을 붙였습니다.
  - 텍스처의 옷과 머리 부분을 회색 명암으로 바꿨습니다. 게임이 사람마다 색을 곱합니다.
  - 파란색, 초록색, 회색 눈동자를 갈색으로 칠했습니다.
  - 먼 거리용 단순 메시를 더했습니다.
- 이 자산은 CC0 1.0을 따릅니다. 원본 저장소 코드의 MIT 라이선스는 이 자산에 적용되지 않습니다. 변환 코드(`tools/bake_people.mjs`, `js/crowd.js`)는 MIT 원본을 옮긴 것이라 첫 줄에 출처를 적었습니다.

## 동작 자료

`people.bin`의 걷기와 서 있기 동작은 `js/character/mocap-clips.js`의 CMU Graphics Lab Motion Capture Database 자료(http://mocap.cs.cmu.edu/)를 이 뼈대에서 샘플링한 것입니다. 시험 번호는 서 있기 139_02, 느린 걷기 16_15, 걷기 16_21입니다. 앉은 자세는 코드로 만들었습니다. 이 자료는 공용 저작물이 아닙니다. 제품에 넣을 수는 있지만 자료 자체를 그대로 재판매할 수는 없습니다. 사이트가 요청하는 감사 문구는 다음과 같습니다.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.


## 봄·가을 보행자와 매장 방문객

세 보행자(지호·수진·동호)는 [MPFB 2.0.18](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18)에서 각각 새로 생성했습니다. `tools/blender_banpo_commuters.py`는 인체 매크로·얼굴 타깃과 아래 MakeHuman CC0 시스템 자산을 사용합니다. `tools/make_hero_mpfb.py`의 캐릭터 생성, 포즈, 리깅 함수를 재사용하지만 플레이어의 얼굴·몸·의복 메시를 불러오지 않습니다. MPFB 애드온 자체는 포함하지 않습니다.

- 지호: young_asian_male, short03, eyebrow008, male_casualsuit01, shoes06.
- 수진: young_asian_female, long01, eyebrow005, female_elegantsuit01, shoes03.
- 동호: middleage_asian_male, short04, eyebrow009, male_elegantsuit01, shoes04.
- 공통: MakeHuman 기본 메시, 타깃, game_engine 가중치, high-poly 눈과 brown_eye 텍스처. 위에 명시한 CMU 걷기·대기 애니메이션을 사용합니다.

은서·재민·유리는 `tools/blender_seoul_midseason.py`에서 [민준 원본](../../characters/minjun/CREDITS.md)의 CC0 손·바지·신발과 새 상의를 조합했습니다. 두 번째 단계에서 MPFB로 각자의 머리와 얼굴을 만들고 공용 아틀라스에 맞춥니다. 재민의 안경은 같은 단계에서 생성합니다.

- 은서에게 young_asian_female, bob02, eyebrow005를 사용했습니다.
- 재민에게 young_asian_male, short02, eyebrow009를 사용했습니다.
- 유리에게 young_asian_female, short03, eyebrow008을 사용했습니다.

- `source/young-asian-female.jpg`: MakeHuman Community CC0 시스템 자산의
  `skins/young_asian_female/young_lightskinned_female_diffuse3.png`를 640×640 RGB JPG로 축소했습니다.
  배포 파일: [MakeHuman CC0 systems assets](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip),
  SHA-256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`.
  동봉된 `young_asian_female.mhmat`은 2020년 9월 CC0 공개 및 당시 권리자 Data Collection AB, Joel Palmius, Jonas Hauquier를 명시합니다.
- `source/{bob,crop,pony}.obj.gz`: 같은 CC0 시스템 자산의
  `hair/bob02/bob02.obj`, `hair/short03/short03.obj`, `hair/ponytail01/ponytail01.obj`를 각각 원본 바이트 그대로 gzip으로 보관했습니다.
  맞는 `*_diffuse.png`는 게임용 원본 `source/{bob,crop,pony}.png`로 축소했습니다.
  Blender 도구가 각 머리의 정점을 두피 바깥쪽으로 맞추고 2단계 상세도와 공용 중성 명암 아틀라스를 만듭니다.
