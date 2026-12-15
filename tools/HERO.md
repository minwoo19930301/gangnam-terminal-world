# 3인칭 캐릭터 만들기

[민준](../assets/models/people/minjun.blend)과 [지원](../assets/models/people/jiwon.blend)의 머리와 의상은 Blender의 재질 미리보기에서 확인할 수 있습니다. 게임의 조명과 눈동자 반사는 브라우저에서 확인하세요. [모델·동작 출처](../assets/characters/minjun/CREDITS.md)에 사용한 자산을 정리했습니다.

[비교 뷰어](https://minwoo19930301.github.io/gangnam-terminal-world/tools/hero_viewer.html?style=valid-m)에서 **VALID 비교**를 누르면 Tiffany Do의 남녀 전신 모델을 같은 조명에서 볼 수 있습니다. [원본과 MIT 라이선스](../assets/models/people/valid/README.md)는 뷰어용으로만 포함해 게임에서 추가로 내려받지 않습니다.

## 준비

게임을 실행할 때는 저장소에 있는 모델을 사용합니다. 모델을 다시 만들 때는 Python 3, Blender와 MPFB, MakeHuman의 CC0 시스템 자산이 필요합니다. [보행자와 직원](../assets/models/people/README.md)도 같은 MPFB 설치를 사용합니다.

1. Blender 5.2를 설치합니다. 제작 환경은 Blender 5.2.2와 내장 NumPy입니다.
2. [MPFB 2.0.18](https://github.com/makehumancommunity/mpfb2/tree/v2.0.18) 확장을 Blender의 사용자 저장소에 설치합니다. 스크립트에서 `bl_ext.user_default.mpfb`를 활성화합니다.
3. [MakeHuman CC0 시스템 자산](https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip)을 내려받아 MPFB의 **Load pack**으로 불러옵니다. macOS에서 기본 데이터 경로는 `~/Library/Application Support/Blender/5.2/extensions/.user/user_default/mpfb/data/`입니다. 그 아래 `skins/young_asian_male`과 `skins/young_asian_female`이 있어야 합니다.

제작에 사용한 압축 파일의 SHA-256 값입니다.

| 파일 | SHA-256 |
| --- | --- |
| `add-on-mpfb-v2.0.18.zip` | `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad` |
| `makehuman_system_assets_cc0.zip` | `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107` |

## 두 캐릭터와 의상 다시 만들기

저장소 루트에서 실행합니다. Blender 실행 파일은 환경 변수 `BLENDER`로 지정할 수 있습니다. 아래 명령은 게임 자산과 편집용 파일을 갱신하므로 Blender에서 따로 수정한 작업은 다른 파일에 보관하세요.

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
python3 tools/build_cast.py
```

[빌드 스크립트](build_cast.py)의 기본 작업 폴더는 `shots/sculpt15/`입니다. 완성한 게임 자산은 다음 경로에 들어갑니다. 편집용 파일은 `assets/models/people/minjun.blend`와 `assets/models/people/jiwon.blend`입니다.

| 캐릭터 | 민소매와 청바지 | 재킷 착용 |
| --- | --- | --- |
| 민준 | `assets/characters/minjun/` | `assets/characters/jacket/` |
| 지원 | `assets/characters/basic-f/` | `assets/characters/jacket-f/` |

1. [fit_portrait.py](fit_portrait.py)가 MPFB로 두상을 맞추고 눈높이를 기준으로 0.5mm 간격의 깊이와 피부색을 추출합니다. 중간 자료는 `m.npz`와 `f.npz`입니다.
2. [minjun_sculpt.py](minjun_sculpt.py)가 이 값을 게임용 얼굴의 정점 위치와 색에 반영합니다. 눈꺼풀과 속눈썹에는 눈을 감는 `blink` 모양 키를 둡니다. 생성기에 직접 진입하면 `MINJUN_FIT` 경로에 따라 얼굴 결과가 달라지므로 전체 재생성에는 위 명령을 사용하세요.
3. [minjun_hair.py](minjun_hair.py)는 머리카락, [minjun_limbs.py](minjun_limbs.py)는 손과 운동화, [minjun_starter.py](minjun_starter.py)는 민소매와 노출된 팔, [hero_tailoring.py](hero_tailoring.py)는 재킷과 바지를 만듭니다. [minjun_rig.py](minjun_rig.py)의 뼈대에 각 부위를 연결합니다.
4. [build_minjun.py](build_minjun.py)가 거리별 메시 세 단계를 내보냅니다. GLB를 따로 열면 세 단계가 겹쳐 보일 수 있습니다. 게임은 [hero.js](../js/character/hero.js)에서 한 번에 한 단계만 표시합니다. 구매한 상의는 각 캐릭터의 재킷 메시를 공유하며 [상품별 색](../js/shopping/wallet.js)을 적용합니다.

각 캐릭터 폴더 안의 파일명은 모두 `minjun.glb`와 `hero.json`입니다. 같은 텍스처는 한 번만 저장하며 다른 폴더에서 `hero.json`의 상대 경로로 참조합니다. 게임 자산을 옮길 때는 네 폴더의 상대 경로를 유지하세요.

## 조형과 동작 확인

개발 의존성 설치 후 `node tests/serve.mjs 8794`로 서버를 시작합니다. [3D 미리보기](http://127.0.0.1:8794/tools/hero_viewer.html)에서는 게임 재질과 무채색 조형을 전환하고 모델을 회전하거나 눈 감기 정도를 조절할 수 있습니다. [게임 화면](http://127.0.0.1:8794/?view=3)에서 **Esc → 인벤토리**로 캐릭터를 바꾸고 V로 시점을 바꿉니다. Ctrl을 누른 채 WASD로 걸어 보거나 Space로 점프하면 [자세 보정](../js/character/stance.js)과 착지를 볼 수 있습니다.

```sh
node tests/character.mjs
node tests/stance.mjs
node tests/character-browser.mjs --channel chromium --out shots/character
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix final --views face,three_quarter,profile,body,side,back,hands --channel chromium
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix clay --views face,three_quarter,profile --clay --channel chromium
```

얼굴은 머리 뼈의 위치와 방향을 기준으로 촬영합니다. `--bodyframe`은 몸의 방향으로, `--blink`는 눈을 감은 상태로 촬영합니다.
