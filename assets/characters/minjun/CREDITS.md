# 3인칭 캐릭터 민준과 지원

[민준 Blender 원본](../../models/people/minjun.blend)과 [지원 Blender 원본](../../models/people/jiwon.blend), 게임용 기본 의상(`minjun`, `basic-f`) 및 재킷(`jacket`, `jacket-f`)에 공통으로 적용되는 출처입니다. [다시 만드는 방법](../../../tools/HERO.md)도 참고하세요.

## 두상과 피부색

[VALID 아바타](../../models/people/valid/README.md) © 2022 Tiffany Do. [MIT 라이선스 전문](../../models/people/valid/LICENSE)은 원본 두 모델과 함께 보관합니다.

[fit_portrait.py](../../../tools/fit_portrait.py)가 남녀 모델의 두상, 피부색, 눈과 눈꺼풀 동작을 추출합니다. [minjun_sculpt.py](../../../tools/minjun_sculpt.py)가 목을 게임용 몸에 연결하고 눈매, 눈썹, 속눈썹과 피부색을 조정합니다. [blender_terminal_leads.py](../../../tools/blender_terminal_leads.py)로 이전 편집본의 눈가, 광대, 턱, 입가와 목의 형상을 다시 다듬었습니다. 머리카락은 게임용으로 새로 만들었습니다.

## 몸과 의상

[minjun_hair.py](../../../tools/minjun_hair.py)에서 머리카락을, [minjun_limbs.py](../../../tools/minjun_limbs.py)에서 손과 운동화를 만듭니다. [minjun_starter.py](../../../tools/minjun_starter.py)와 [hero_tailoring.py](../../../tools/hero_tailoring.py)에서 기본 민소매, 청바지와 재킷을 만듭니다. [crew.js](../../../js/character/crew.js), [facings.js](../../../js/character/facings.js)와 [garments.js](../../../js/character/garments.js)가 게임에서 반소매와 옷장 의상, 장식과 주름을 추가합니다.

[minjun_rig.py](../../../tools/minjun_rig.py)의 뼈대 기준 위치는 [게임 뼈대](../../../js/character/rig.js)와 같습니다. 이 뼈대와 동작 합성 코드의 원작은 Patrick Sun의 [GTA-Times-Square](https://github.com/pattssun/GTA-Times-Square/tree/46247fd/src)이며 [MIT 라이선스](../../../LICENSES/GTA-Times-Square-MIT.txt)를 따릅니다.

## 조형 참고 자료

초기 조형에서는 [가상 인물 참고 이미지](../../../tools/portraits/prompts.md)에서 정면 비율을 잡고 아래 자료에서 눈썹과 광대, 코와 입 주변의 깊이 및 턱과 목의 연결을 비교했습니다.

- [Human Base Meshes v1.4.1](https://www.blender.org/download/demo-files/) · Blender Studio, CC0. `GEO-head_animation_realistic`의 단면을 참고했습니다.
- [아그리파 흉상 3D 스캔](https://commons.wikimedia.org/wiki/File:49-msr-marcus-agrippa.stl) · Musée Saint-Raymond, Toulouse 소장. Scan The World 제작.
- [East Asian Man Head](https://mint.gg/free-3d-models/east-asian-man-head) · Mint, CC0.

## 동작 자료

[동작 클립](../../../js/character/mocap-clips.js)은 [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/)의 동작을 Patrick Sun의 GTA-Times-Square에서 이 뼈대에 옮긴 것입니다. 이 동작 자료는 공용 저작물이 아닙니다. 제품에 넣을 수는 있지만 자료 자체를 그대로 재판매할 수는 없습니다. 사이트가 요청하는 감사 문구는 다음과 같습니다.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## 이전 모델

이전 3인칭 모델(`assets/characters/hero/`, 원본 저장소의 Kofi)은 Git 기록에 남아 있습니다.
