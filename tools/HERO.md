# 3인칭 캐릭터 만들기 (MPFB)

`assets/characters/minjun/`의 모델은 `tools/make_hero_mpfb.py` 하나로 다시 만들 수 있습니다. 같은 입력이면 같은 `minjun.glb`가 나옵니다.

## 준비

1. Blender 5.2를 씁니다. 이 저장소의 모델은 `/Applications/Blender.app`(5.2.2 LTS)으로 만들었습니다.
2. MPFB 2.0.18 확장(`add-on-mpfb-v2.0.18.zip`)을 사용자 저장소에 설치합니다.
   - 보통은 `blender --command extension install-file -r user_default -e add-on-mpfb-v2.0.18.zip`로 설치합니다.
   - 이 기계에서는 Blender 안의 Python 실행 파일에 실행 권한이 없어서 이 명령이 실패했습니다. 그래서 zip을 `~/Library/Application Support/Blender/5.2/extensions/user_default/mpfb/`에 그대로 풀었습니다. 결과는 같습니다. 스크립트가 `bl_ext.user_default.mpfb`를 켭니다.
3. MakeHuman CC0 자산 묶음(`makehuman_system_assets_cc0.zip`)을 MPFB 사용자 데이터 폴더에 풉니다.
   - 폴더는 `~/Library/Application Support/Blender/5.2/extensions/.user/user_default/mpfb/data/`입니다.
   - MPFB의 "Load pack" 버튼도 이 폴더에 zip을 푸는 일만 합니다.

## 실행

```sh
# 얼굴 미리 보기 (Blender 렌더, 정면·3/4·옆·전신)
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage face --out /tmp/hero-face
# 모델 만들기
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage build --out assets/characters/minjun
# 텍스처만 다시 만들기
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage tex --out assets/characters/minjun
```

`build`는 10초 남짓 걸립니다. `--stage tex`는 `hero.json`을 바꾸지 않습니다. 텍스처 이름이 늘면 `build`를 돌립니다.

## MPFB 설정

- 체형(macro): 남성 1.0, 나이 29세(0.5308), 근육 0.6, 체중 0.42, 비례 0.6, 아시아 1.0(아프리카 0, 코카서스 0).
- 키는 높이 슬라이더를 이분 탐색해 맨발 175 cm로 맞춥니다(약 0.604). 신발 밑창까지 넣으면 약 177.5 cm입니다.
- 얼굴 타깃은 아시아 macro 위에 작은 값만 얹었습니다. 목록은 스크립트의 `FACE`에 있습니다.
  - 얼굴살과 볼살을 줄였습니다.
  - 광대와 턱끝을 조금 세웠습니다.
  - 입술 두께, 코 폭, 이중턱을 줄였습니다.
  - 눈을 조금 더 뜨게 했습니다(`eye-height2-incr` 0.25).
- 자산: `young_asian_male` 피부, `high-poly` 눈(`brown`), `eyebrow001`, `eyelashes01`, `short02`, `male_casualsuit05`, `shoes05`. 옷의 delete group이 옷 아래 몸을 지웁니다.

## 게임 뼈대에 맞추기

게임의 뼈대(`js/character/rig.js`)는 그대로 둡니다. 동작 자료, 보행자 굽기, 검사가 모두 이 뼈대에 기대기 때문입니다.

1. MPFB의 `game_engine` 뼈대를 붙입니다.
2. 이 뼈대를 게임 뼈대의 쉬는 자세로 돌립니다. 회전만 쓰고 늘이지 않습니다.
   - 다리를 곧게 폅니다.
   - 상체를 `spine_01`에서 뒤로 조금 젖혀 어깨를 게임 어깨 위에 둡니다.
   - 팔을 내리고 손바닥이 허벅지를, 엄지가 앞을 보게 합니다. 비틀림은 위팔과 아래팔이 반씩 나눕니다.
   - 손가락은 곧게 폅니다.
3. 그 자세로 모든 메시를 굳힙니다.
4. 가중치 이름을 게임 뼈 이름으로 바꿉니다. 몸통(`pelvis`, `spine_01~03`)의 가중치는 합친 뒤 게임 척추 관절 높이에 맞춰 다시 나눕니다. MPFB와 게임의 척추 관절은 높이가 최대 17 cm 다릅니다.
5. 관절 위치 차이는 `hero.json`의 `built.joint_gap_m`에 남습니다. 몸통 말고는 모두 3 cm 안입니다.

눈 깜빡임은 MPFB의 `asian` 눈 감기 표정 타깃 두 개로 만듭니다. 속눈썹은 눈을 감은 피부에 다시 맞춰서 같은 모양 키(`blink`)를 얻습니다. 숨쉬기는 셰이더(`hero-mat.js`)가 합니다.

## 상세도와 크기

- 상세도 1·2는 Decimate로 줄입니다. 비율은 `LOD_RATIO`에 있습니다.
- 삼각형 수: 29,676 / 6,719 / 2,180.
- 내려받는 크기: 모두 약 3.2 MB(glb 1.46 MB). 이전 모델은 6.1 MB였습니다.

## 확인

- `node tests/character.mjs`: 파일, 상세도, 깜빡임, 관절 이름, 팔다리 정점이 제 뼈 위에 있는지를 봅니다.
- `node tests/character-browser.mjs`: 실제 페이지에서 피부·머리 색, 정면 얼굴 색, 동작, 차 타고 내리기를 봅니다.
- `node tools/hero_shots.mjs --base <url> --out <dir>`: 얼굴과 전신 사진을 찍습니다.
- `node tools/hero_perf.mjs --urls <old>,<new>`: 3인칭 프레임 시간을 비교합니다.
