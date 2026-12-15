# 3인칭 캐릭터 민준과 지원

[민준 Blender 원본](../../models/people/minjun.blend)과 [지원 Blender 원본](../../models/people/jiwon.blend), 게임용 기본 의상(`minjun`, `basic-f`) 및 재킷(`jacket`, `jacket-f`)에 공통으로 적용되는 출처입니다. [다시 만드는 방법](../../../tools/HERO.md)도 참고하세요.

## 두상과 피부색

- [MakeHuman Community](http://www.makehumancommunity.org/)의 기본 인체 메시와 변형 타깃, [시스템 자산 묶음](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip)의 `young_asian_male`, `young_asian_female` 피부 재질을 사용했습니다. 원본 자산은 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)입니다.
- 두 재질의 `.mhmat` 파일은 2020년 9월 CC0 공개 당시 권리자로 Data Collection AB, Joel Palmius, Jonas Hauquier를 명시합니다.
- 제작 시 Blender에서 [MPFB 2.0.18](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18)로 두상을 조정했습니다. [fit_portrait.py](../../../tools/fit_portrait.py)가 얼굴 표면 깊이와 원본 UV의 피부색을 0.5mm 간격으로 추출합니다. [minjun_sculpt.py](../../../tools/minjun_sculpt.py)가 이를 게임용 메시의 좌표와 정점 색에 섞고 눈꺼풀, 콧구멍, 입술의 윤곽과 눈 감기 동작을 따로 처리합니다. 게임에는 MPFB 확장을 포함하지 않습니다.

## 몸과 의상

[minjun_hair.py](../../../tools/minjun_hair.py)에서 머리카락을, [minjun_limbs.py](../../../tools/minjun_limbs.py)에서 손과 운동화를 만듭니다. [minjun_starter.py](../../../tools/minjun_starter.py)와 [hero_tailoring.py](../../../tools/hero_tailoring.py)에서 기본 민소매, 청바지와 재킷을 만듭니다.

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
