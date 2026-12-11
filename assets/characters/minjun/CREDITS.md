# 3인칭 캐릭터 모델 출처

이 폴더의 파일(`minjun.glb`, `hero.json`, `minjun_*.jpg`, `minjun_*.png`)은 `tools/make_hero_mpfb.py`가 Blender 5.2에서 MPFB 2.0.18로 만든 것입니다. 만드는 방법은 [tools/HERO.md](../../../tools/HERO.md)에 있습니다.

## 도구

- MPFB 2.0.18 (MakeHuman for Blender, http://static.makehumancommunity.org/mpfb.html), GPL-3.0-or-later.
  - 도구만 썼고 저장소에는 넣지 않았습니다. `tools/make_hero_mpfb.py`는 Blender 안에서 MPFB 모듈을 불러 쓰는 스크립트입니다.
  - 받은 파일: `add-on-mpfb-v2.0.18.zip`(45,956,992 바이트, sha256 `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad`).
  - MakeHuman이 밝힌 방침은 이 도구로 내보낸 모델을 CC0로 두는 것입니다(MakeHuman 라이선스의 출력물 예외). 그래서 이 모델에는 GPL이 적용되지 않는다고 봅니다.
- 기본 메시, 체형 타깃(macro), 얼굴 타깃, 눈 감기 표정 타깃(`expression/units/asian/eye-left-closure`, `eye-right-closure`), `game_engine` 뼈대와 가중치는 MPFB에 들어 있는 MakeHuman 자료입니다.
  - 기본 메시(`data/3dobjs/base.obj`) 머리말에 2020년 CC0 공개가 적혀 있습니다.
  - 가중치(`data/rigs/standard/weights.game_engine.json`)에는 `"license": "CC0"`가 적혀 있습니다.
  - 타깃 파일과 뼈대 정의(`rig.game_engine.json`)에는 라이선스 줄이 없습니다. 이 둘은 위 MakeHuman 방침에 기댑니다.

## 쓴 CC0 자산

MakeHuman system assets(`makehuman_system_assets_cc0.zip`, 280,737,770 바이트, sha256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`)에서 가져왔습니다. 자산 묶음의 `packs/makehuman_system_assets.json`에 아래 자산이 모두 `CC0`로 적혀 있습니다. 각 파일 머리말에 적힌 2020년 CC0 공개 당시 저작권자는 Data Collection AB, Joel Palmius, Jonas Hauquier입니다.

| 쓰임 | 자산 | 쓴 파일 | 바꾼 것 |
|---|---|---|---|
| 피부 | `skins/young_asian_male` | `young_lightskinned_male_diffuse3.png` | 입술의 분홍을 피부보다 조금 짙은 장밋빛 갈색으로 바꿈. 입 안쪽의 붉은 부분을 짙은 적갈색으로 칠함. 법선 맵은 이 텍스처의 잔무늬로 새로 만듦 |
| 눈 | `eyes/high-poly`, `eyes/materials/brown` | `high-poly.obj`, `brown_eye.png` | 홍채를 붉은 기 없는 짙은 갈색으로 바꾸고 흰자를 밝힘. 각막 껍질 면은 뺌 |
| 눈썹 | `eyebrows/eyebrow010` | `eyebrow010.png` | 짙은 흑갈색으로 칠하고 획을 1텍셀 넓힘 |
| 속눈썹 | `eyelashes/eyelashes01` | `eyelashes01.png` | 검게 칠함. 아래 속눈썹은 뺌 |
| 머리카락 | `hair/short02` | `short02_diffuse.png` | 거의 검은색(#1b1613 근처)으로 칠함 |
| 옷 | `clothes/male_casualsuit05` | `male_casualsuit05_diffuse.png`, `_normal.png`, `_ao.png` | 재킷을 짙은 남색 계열로, 청바지를 짙은 인디고로, 셔츠 줄무늬를 회색으로 바꿈. AO로 ORM을 만듦 |
| 신발 | `clothes/shoes05` | `shoes05_diffuse.png` | 초록 장식을 밝은 회색으로 바꿔 흰 운동화로 만듦 |

자산 묶음에는 겨울 패딩이 없습니다. 그래서 가장 가까운 재킷인 `male_casualsuit05`를 어둡게 칠했습니다.

## 동작 자료

캐릭터 동작(`js/character/mocap-clips.js`)은 CMU Graphics Lab Motion Capture Database(http://mocap.cs.cmu.edu/)의 자료를 원본 저장소(Patrick Sun의 GTA-Times-Square)가 이 뼈대에 옮긴 것입니다. 공용 저작물이 아닙니다. 제품에 넣을 수는 있지만 자료 자체를 그대로 재판매할 수는 없습니다. 사이트가 요청하는 감사 문구는 다음과 같습니다.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## 이전 모델

이전 3인칭 모델(`assets/characters/hero/`, 원본 저장소의 Kofi)은 이 브랜치에서 지웠습니다. git 기록에는 남아 있습니다.
