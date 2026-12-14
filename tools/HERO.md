# 3인칭 캐릭터 만들기

[편집용 Blender 파일](../assets/models/people/minjun.blend)에는 텍스처 12장이 들어 있습니다. 머리와 옷은 Blender의 재질 미리보기로 확인할 수 있습니다. 실제 게임 조명과 눈동자 반사는 브라우저에서 확인하세요.

## 다시 만들기

저장소 루트에서 Blender 5.2.2와 내장 NumPy로 실행합니다. 아래 명령은 게임 파일과 편집용 파일을 함께 갱신합니다. Blender에서 수작업으로 수정한 부분은 다시 생성할 때 사라지므로 별도 파일에 저장하세요.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/build_minjun.py -- --stage build --out assets/characters/minjun --blend assets/models/people/minjun.blend
```

`minjun_sculpt.py`에 두상과 눈 감기 모양 키(`blink`), `minjun_hair.py`에 머리카락, `minjun_limbs.py`에 손과 운동화, `hero_tailoring.py`에 재킷과 바지가 있습니다. `minjun_rig.py`의 52개 뼈가 기존 게임 동작과 연결됩니다. [조형 자료와 출처](../assets/characters/minjun/CREDITS.md)는 빌드에 필요하지 않습니다.

`minjun.glb`에는 거리별로 쓸 메시 세 벌이 같은 자리에 있습니다. 게임은 `js/character/hero.js`에서 한 번에 한 단계만 표시하고 `hero.json`을 읽어 부위별 재질을 연결합니다. GLB만 따로 열면 세 단계가 겹쳐 보일 수 있습니다.

## 조형과 동작 확인

개발 의존성 설치 후 `node tests/serve.mjs 8794`로 서버를 시작합니다. [3D 미리보기](http://127.0.0.1:8794/tools/hero_viewer.html)에서는 게임 재질과 무채색 조형을 전환하고, 모델을 회전하거나 눈 감기 정도를 조절할 수 있습니다. [게임 화면](http://127.0.0.1:8794/?view=3)에서는 V로 시점을 바꿉니다.

```sh
node tests/character.mjs
node tests/character-browser.mjs --channel chromium --out shots/character
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix final --views face,three_quarter,profile,body,side,back,hands --channel chromium
node tools/hero_shots.mjs --base http://127.0.0.1:8794/ --out shots/next-hero --prefix clay --views face,three_quarter,profile --clay --channel chromium
```

얼굴 사진은 머리 뼈의 위치와 방향을 기준으로 찍습니다. `--bodyframe`은 몸의 방향으로 촬영하고 `--blink`는 눈을 감은 상태로 촬영합니다.

## 보행자 모델

[보행자와 직원 제작](../assets/models/people/README.md)에 쓰는 MPFB 설치 방법입니다. 주인공은 별도 확장 없이 제작할 수 있습니다.

1. Blender 5.2를 씁니다. 이 저장소의 모델은 `/Applications/Blender.app`(5.2.2 LTS)으로 만들었습니다.
2. MPFB 2.0.18 확장(`add-on-mpfb-v2.0.18.zip`)을 사용자 저장소에 설치합니다.
   - 이 저장소의 모델을 만든 파일은 45,956,992 바이트, sha256 `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad`입니다.
   - MPFB 안내 페이지는 http://static.makehumancommunity.org/mpfb.html 입니다. 받은 정확한 주소는 기록하지 못했습니다. 같은 파일인지는 위 sha256으로 확인합니다.
   - 보통은 `blender --command extension install-file -r user_default -e add-on-mpfb-v2.0.18.zip`로 설치합니다.
   - 이 기계에서는 Blender 안의 Python 실행 파일에 실행 권한이 없어서 이 명령이 실패했습니다. 그래서 zip을 `~/Library/Application Support/Blender/5.2/extensions/user_default/mpfb/`에 그대로 풀었습니다. 결과는 같습니다. 스크립트가 `bl_ext.user_default.mpfb`를 켭니다.
3. MakeHuman CC0 자산 묶음(`makehuman_system_assets_cc0.zip`)을 MPFB 사용자 데이터 폴더에 풉니다.
   - 이 저장소의 모델을 만든 파일은 280,737,770 바이트, sha256 `b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107`입니다. 받은 주소는 기록하지 못했습니다.
   - 폴더는 `~/Library/Application Support/Blender/5.2/extensions/.user/user_default/mpfb/data/`입니다.
   - MPFB의 "Load pack" 버튼도 이 폴더에 zip을 푸는 일만 합니다.
