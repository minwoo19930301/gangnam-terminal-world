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

얼굴과 귀, 목은 MPFB로 만든 피부 메시를 바탕으로 `tools/blender_banpo_commuters.py`에서 인물별로 조형합니다. 아래 MakeHuman CC0 피부 텍스처를 Blender에서 읽어 정점별 피부색을 저장하고 입술과 볼의 색을 보정합니다. 안구 표면과 눈꺼풀 움직임은 별도로 만들고 홍채와 눈썹은 게임에서 계산합니다.

여섯 명의 몸과 머리카락은 [MPFB 2.0.18](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18)에서 각각 생성했습니다. `tools/blender_banpo_commuters.py`는 인체 매크로·얼굴 타깃과 아래 MakeHuman CC0 시스템 자산을 사용합니다. `tools/make_hero_mpfb.py`의 생성·포즈·리깅 함수를 재사용합니다. MPFB 애드온 자체는 포함하지 않습니다.

- 지호 — young_asian_male, short01, eyebrow010, male_casualsuit03, shoes02
- 은서 — young_asian_female, bob01, eyebrow002, shoes05
- 재민 — middleage_asian_male, short04, eyebrow008, shoes06
- 수진 — middleage_asian_female, braid01, eyebrow005, female_elegantsuit01, shoes03
- 동호 — middleage_asian_male, short02, eyebrow008, male_elegantsuit01, shoes01
- 유리 — young_asian_female, ponytail01, eyebrow008, shoes06

공통으로 MakeHuman 기본 메시와 타깃, game_engine 가중치와 위에 명시한 CMU 걷기·대기 애니메이션을 썼습니다. high-poly 눈은 각 모델의 눈높이를 구하는 데 사용했습니다. 은서·재민·유리를 생성할 때 각각 female_elegantsuit01, male_casualsuit01, female_elegantsuit01을 피팅한 뒤 최종 의상은 `tools/blender_seoul_midseason.py`의 래글런 생성 함수와 새로 만든 바지·직물 패턴으로 구성했습니다. 재민의 안경도 함께 생성합니다.

## 터미널 인물 리모델링

`source/commuter-sculpts.bin.gz`는 위 MPFB 기반 인물 파일에서 얼굴, 눈, 머리카락, 안경, 손과 해당 정점의 가중치를 추출해 보관한 입력 자료입니다. 기존 의상과 신발은 포함하지 않습니다. `tools/blender_terminal_people.py`가 이 자료를 바탕으로 얼굴과 손, 머리카락을 조형하고 상의, 하의, 신발과 장신구를 새로 만듭니다. 편집용 뼈대의 관절 위치는 `js/character/rig.js`와 맞췄습니다. 해당 코드의 출처와 사용 조건은 [MIT 라이선스](../../../LICENSES/GTA-Times-Square-MIT.txt)에 있습니다. 연령, 헤어스타일, 옷의 여유를 조절하는 모양 키와 휴대폰, 안경, 모자, 시계는 이 제작 단계에서 만들었습니다. `js/crowd.js`는 위 동작 자료를 바탕으로 고개와 어깨의 움직임을 조정하고 손목 위치를 정해 팔꿈치 각도를 계산합니다. 가방과 손을 사용하는 자세에도 같은 뼈대를 사용합니다.

## 이전 제작 단계에서 보존한 자료

- `source/young-asian-female.jpg`: MakeHuman Community CC0 시스템 자산의
  `skins/young_asian_female/young_lightskinned_female_diffuse3.png`를 640×640 RGB JPG로 축소했습니다.
  배포 파일: [MakeHuman CC0 systems assets](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip),
  SHA-256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`.
  동봉된 `young_asian_female.mhmat`은 2020년 9월 CC0 공개 및 당시 권리자 Data Collection AB, Joel Palmius, Jonas Hauquier를 명시합니다.
- `source/{bob,crop,pony}.obj.gz`: 같은 CC0 시스템 자산의
  `hair/bob02/bob02.obj`, `hair/short03/short03.obj`, `hair/ponytail01/ponytail01.obj`를 각각 원본 바이트 그대로 gzip으로 보관했습니다.
  맞는 `*_diffuse.png`는 게임용 원본 `source/{bob,crop,pony}.png`로 축소했습니다.
  Blender 도구가 각 머리의 정점을 두피 바깥쪽으로 맞추고 2단계 상세도와 공용 중성 명암 아틀라스를 만듭니다.
