# 3인칭 캐릭터 만들기

[민준](../assets/models/people/minjun.blend)과 [지원](../assets/models/people/jiwon.blend)의 머리와 의상은 Blender의 재질 미리보기에서 확인할 수 있습니다. 게임의 조명과 눈동자 반사는 브라우저에서 확인하세요. [모델·동작 출처](../assets/characters/minjun/CREDITS.md)에 사용한 자산을 정리했습니다.

[비교 뷰어](https://minwoo19930301.github.io/gangnam-terminal-world/tools/hero_viewer.html?style=valid-m)에서 **VALID 원본**을 누르면 Tiffany Do의 남녀 전신 모델을 같은 조명에서 볼 수 있습니다. 게임에서는 [원본](../assets/models/people/valid/README.md)에서 추출한 두상을 캐릭터에 맞춰 사용합니다. 원본 전신 파일은 비교할 때만 내려받습니다.

## 준비

게임은 저장소에 있는 완성 모델로 실행합니다. 두 주인공을 다시 만들려면 Python 3과 Blender, Node.js를 설치하고 저장소 루트에서 `npm ci`를 실행하세요. 현 편집본은 Blender 4.5.11 LTS와 내장 NumPy에서 제작하고 재출력했습니다. Blender 버전에 따라 메시 단순화와 이미지 인코딩 결과가 달라질 수 있습니다. [보행자와 직원](../assets/models/people/README.md)을 만들 때 필요한 MPFB는 주인공 빌드에는 쓰지 않습니다.

## 두 캐릭터와 의상 다시 만들기

저장소 루트에서 실행합니다. Blender 실행 파일은 환경 변수 `BLENDER`로 지정할 수 있습니다. 기본 빌드는 저장소의 민준과 지원 편집본을 읽어 게임 자산을 갱신합니다. 두 Blender 파일의 내용은 그대로 유지됩니다.

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
python3 tools/build_cast.py --work shots/people/cast
```

[빌드 스크립트](build_cast.py)의 기본 작업 폴더는 `shots/cast16/`입니다. 완성한 게임 자산은 다음 경로에 들어갑니다. 편집용 파일은 `assets/models/people/minjun.blend`와 `assets/models/people/jiwon.blend`입니다.

두 파일의 가장 정밀한 메시를 수정할 때는 메시 이름과 정점 순서를 유지하세요. 눈꺼풀과 속눈썹은 `Basis`와 `blink` 모양 키를 함께 맞춰 주세요. 두 파일을 별도 폴더에 같은 이름으로 두고 `--sculpts 폴더경로`를 지정하면 외부 편집본으로 빌드할 수 있습니다. `--update-sculpts`를 추가하면 새로 생성한 거리별 메시와 재질을 포함한 모델로 저장소의 Blender 파일 두 개를 교체합니다.

| 캐릭터 | 민소매와 청바지 | 재킷 착용 |
| --- | --- | --- |
| 민준 | `assets/characters/minjun/` | `assets/characters/jacket/` |
| 지원 | `assets/characters/basic-f/` | `assets/characters/jacket-f/` |

1. [decode_valid.mjs](decode_valid.mjs)가 두 원본 GLB의 메시 압축을 풉니다. [fit_portrait.py](fit_portrait.py)가 Blender에서 두상과 안구의 정점, 면, UV 좌표, 피부색, 눈꺼풀의 움직임을 추출해 `atlas/M.npz`와 `atlas/F.npz`에 저장합니다.
2. [minjun_sculpt.py](minjun_sculpt.py)가 두상에 맞춰 눈매와 피부색을 조절하고 턱 아래부터 목까지 게임 뼈대에 연결합니다. 눈꺼풀과 속눈썹에는 눈을 감는 `blink` 모양 키를 둡니다. 생성기에 직접 진입하면 `MINJUN_FIT` 경로에 따라 얼굴 결과가 달라지므로 전체 재생성에는 위 명령을 사용하세요.
3. [minjun_hair.py](minjun_hair.py)는 머리카락, [minjun_limbs.py](minjun_limbs.py)는 손과 운동화, [minjun_starter.py](minjun_starter.py)는 민소매와 노출된 팔, [hero_tailoring.py](hero_tailoring.py)는 재킷과 바지를 만듭니다. [minjun_rig.py](minjun_rig.py)의 뼈대에 각 부위를 연결합니다.
4. [build_minjun.py](build_minjun.py)가 편집본의 조형과 눈 감기 동작을 반영합니다. 재킷에도 같은 얼굴과 손, 청바지를 적용하고 지원의 긴 머리는 재킷 위로 늘어뜨립니다. 눈 위치와 크기를 다시 계산하고 거리별 메시 세 단계를 내보냅니다. GLB를 따로 열면 세 단계가 겹쳐 보일 수 있습니다. 게임은 [hero.js](../js/character/hero.js)에서 한 번에 한 단계만 표시합니다.

각 캐릭터 폴더 안의 파일명은 모두 `minjun.glb`와 `hero.json`입니다. 같은 텍스처는 한 번만 저장하며 다른 폴더에서 `hero.json`의 상대 경로로 참조합니다. 게임 자산을 옮길 때는 네 폴더의 상대 경로를 유지하세요.

### 편집본과 게임 의상

[단계별 조형 도구](blender_terminal_leads.py)는 이전 편집본의 눈꺼풀, 턱과 입가, 뒷머리, 쇄골, 손, 바지와 운동화를 각 인물에 맞춰 바꿉니다. 이 변경은 현재 두 Blender 파일에 이미 반영되어 있습니다. 이전 편집본(`25d98217`의 `assets/models/people/minjun.blend`, `jiwon.blend`)부터 조형을 다시 진행할 때만 다음 명령을 사용하세요. 첫 명령의 출력은 메시와 눈 감기 모양 키를 담은 중간 파일입니다.

```sh
"$BLENDER" -b --factory-startup --disable-autoexec --python-exit-code 1 \
  -P tools/blender_terminal_leads.py -- 이전편집본폴더 shots/people/sculpts
python3 tools/build_cast.py --sculpts shots/people/sculpts --work shots/people/cast --update-sculpts
```

[앞머리](minjun_hair.py)와 [끈·아일렛](minjun_limbs.py)은 빌드 단계에서 이전 메시 뒤에 한 번 추가됩니다. 편집본에 이 조형이 이미 있으면 편집한 정점을 그대로 사용합니다.

게임의 기본 반소매와 옷장 차림은 [garments.js](../js/character/garments.js)에서 조립합니다. 민소매와 재킷 두 종류의 기본 메시 중 하나를 선택해 [소매와 몸판](../js/character/crew.js), [옷깃·주머니·단추](../js/character/facings.js), [신발](../js/character/footwear.js)을 같은 뼈대에 맞춥니다. Blender와 비교 뷰어에서는 옷을 입히기 전의 기본 메시가 보입니다. 옷장과 게임에서 완성된 차림을 확인하세요.

[운전석 자세](../js/character/seated.js)는 장면에 이미 불러온 플레이어의 중거리 모델과 텍스처를 공유합니다. 운전석에 별도 뼈대를 만들고 차종별 카울 높이와 발밑 공간에 맞춰 팔과 다리를 굽힙니다. 1인칭으로만 시작해 플레이어를 불러오지 않은 경우 [운전석](../js/drive/driver.js)에는 군중의 착석 모델이 표시됩니다.

## 조형과 동작 확인

개발 의존성 설치 후 `node tests/serve.mjs 8794`로 서버를 시작합니다. [3D 미리보기](http://127.0.0.1:8794/tools/hero_viewer.html)에서는 게임 재질과 무채색 조형을 전환하고 모델을 회전하거나 눈 감기 정도를 조절할 수 있습니다. [게임 화면](http://127.0.0.1:8794/?view=3)에서 **Esc → 인벤토리**로 캐릭터를 바꾸고 V로 시점을 바꿉니다. Ctrl을 누른 채 WASD로 걸어 보거나 Space로 점프하면 [자세 보정](../js/character/stance.js)과 착지를 볼 수 있습니다.

```sh
node tests/character.mjs
node tests/valid-portraits.mjs
node tests/stance.mjs
node tests/wardrobe.mjs
node tests/headwear.mjs
node tests/drive.mjs
node tests/drive-browser.mjs --out shots/people/drive
node tests/character-browser.mjs --channel chromium --out shots/character
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix final --views face,three_quarter,profile,body,side,back,hands --channel chromium
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix clay --views face,three_quarter,profile --clay --channel chromium
```

얼굴은 머리 뼈의 위치와 방향을 기준으로 촬영합니다. `--bodyframe`은 몸의 방향으로, `--blink`는 눈을 감은 상태로 촬영합니다.

## 보행자 제작용 MPFB 준비

1. Blender 5.2를 설치합니다. 제작 환경은 Blender 5.2.2와 내장 NumPy입니다.
2. [MPFB 2.0.18](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18) 확장을 Blender의 사용자 저장소에 설치합니다. 스크립트에서 `bl_ext.user_default.mpfb`를 활성화합니다.
3. [MakeHuman CC0 시스템 자산](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip)을 내려받아 MPFB의 **Load pack**으로 불러옵니다. macOS에서 기본 데이터 경로는 `~/Library/Application Support/Blender/5.2/extensions/.user/user_default/mpfb/data/`입니다. 그 아래 `skins/young_asian_male`과 `skins/young_asian_female`이 있어야 합니다.

제작에 사용한 압축 파일의 SHA-256 값입니다.

| 파일 | SHA-256 |
| --- | --- |
| `add-on-mpfb-v2.0.18.zip` | `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad` |
| `makehuman_system_assets_cc0.zip` | `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107` |
