# 3인칭 캐릭터 민준

[Blender 원본](../../models/people/minjun.blend)과 게임용 `minjun.glb`, `hero.json` 및 텍스처 12장은 [제작 도구](../../../tools/build_minjun.py)로 만들었습니다. [다시 만드는 방법](../../../tools/HERO.md)을 참고하세요.

## 모델과 재질

- 빈 메시에서 시작해 `minjun_sculpt.py`로 두상, 눈과 눈꺼풀, 목을, `minjun_hair.py`로 헤어스타일을 만들었습니다. `minjun_limbs.py`는 손과 신발을, `hero_tailoring.py`는 재킷과 바지를 만듭니다. 색과 질감은 코드로 생성합니다.
- `minjun_rig.py`의 뼈대 기준 위치는 `js/character/rig.js`에서 가져왔습니다. 원작은 Patrick Sun의 GTA-Times-Square이며 [MIT 라이선스](../../../LICENSES/GTA-Times-Square-MIT.txt)를 따릅니다.

## 조형 참고 자료

정면 비율은 [가상 인물 참고 이미지](../../../tools/portraits/prompts.md)를 기준으로 잡았습니다. Blender Studio의 애니메이션용 두상을 눈높이에 맞춰 수평으로 자른 단면에서 눈썹, 광대, 코와 입 주변의 깊이를 비교했습니다. 흉상과 다른 두상에서도 턱에서 목으로 이어지는 모양을 살폈습니다. 사진이나 외부 두상 메시를 게임에 넣지 않았습니다.

- [Human Base Meshes v1.4.1](https://www.blender.org/download/demo-files/) · Blender Studio, CC0. `GEO-head_animation_realistic`의 단면을 참고했습니다.
- [아그리파 흉상 3D 스캔](https://commons.wikimedia.org/wiki/File:49-msr-marcus-agrippa.stl) · Musée Saint-Raymond, Toulouse 소장. Scan The World 제작.
- [East Asian Man Head](https://mint.gg/free-3d-models/east-asian-man-head) · Mint, CC0.

## 동작 자료

캐릭터 동작(`js/character/mocap-clips.js`)은 CMU Graphics Lab Motion Capture Database(http://mocap.cs.cmu.edu/)의 자료를 원본 저장소(Patrick Sun의 GTA-Times-Square)가 이 뼈대에 옮긴 것입니다. 공용 저작물이 아닙니다. 제품에 넣을 수는 있지만 자료 자체를 그대로 재판매할 수는 없습니다. 사이트가 요청하는 감사 문구는 다음과 같습니다.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## 이전 모델

이전 3인칭 모델(`assets/characters/hero/`, 원본 저장소의 Kofi)은 이 브랜치에서 지웠습니다. git 기록에는 남아 있습니다.
