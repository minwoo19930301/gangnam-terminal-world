# 3인칭 캐릭터 만들기 (MPFB)

`assets/characters/minjun/`의 모델은 `tools/make_hero_mpfb.py` 하나로 다시 만들 수 있습니다. 같은 입력이면 같은 `minjun.glb`가 나옵니다.

## 준비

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

## 실행

```sh
# 얼굴 미리 보기 (Blender 렌더, 정면·3/4·옆·전신)
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage face --out /tmp/hero-face
# 모델 만들기
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage build --out assets/characters/minjun
# 기존 텍스처를 유지하면서 메시와 hero.json만 다시 만들기
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage mesh --out assets/characters/minjun
# 텍스처만 다시 만들기
blender -b --factory-startup --python tools/make_hero_mpfb.py -- --stage tex --out assets/characters/minjun
```

`build`는 10초 남짓 걸립니다. `--stage tex`는 `hero.json`을 바꾸지 않습니다. 텍스처 이름이 늘면 `build`를 돌립니다.

## MPFB 설정

- 체형(macro): 남성 1.0, 나이 29세(0.5308), 근육 0.6, 체중 0.42, 비례 0.6, 아시아 1.0(아프리카 0, 코카서스 0).
- 키는 높이 슬라이더를 이분 탐색해 맨발 175 cm로 맞춥니다(약 0.604). 신발 밑창까지 넣으면 약 177.5 cm입니다.
- 얼굴 타깃은 아시아 macro 위에 얹습니다. 목록은 스크립트의 `FACE`에 있습니다.
  - 얼굴을 넓고 턱을 부드럽게 했습니다. 광대를 넓히고, 볼살을 조금 빼고, 턱끝을 짧게 했습니다.
  - 콧대를 낮추고 코끝을 둥글게, 아래로 조금 내렸습니다.
  - 아시아 macro의 두꺼운 입술을 얇게 하고 뒤로 넣었습니다. 얇아진 입술이 벌어지지 않게 가운데를 다시 붙였습니다.
  - 양쪽 윗눈꺼풀의 높이에 미세한 차이를 주고 눈 밑의 볼륨을 살렸습니다.
  - `--face '{}'`로 돌리면 macro만 씁니다. 바꿔 볼 때 비교 기준으로 씁니다.
- `refine_face`에서 턱과 목, 볼의 윤곽에 면을 추가하고 눈썹을 이마 곡면에 맞춥니다. 눈을 뜬 자세의 아래 눈꺼풀만 둥글게 다듬어 눈을 감았을 때 원래처럼 위아래가 맞닿습니다.
- 피부 정점 색에는 머리카락 아래 두피와 입술이 맞닿는 선, 턱과 귀 주변의 그림자를 담습니다. 턱과 귀 주변은 표면에서 반경 46 mm 안에서 빛을 가리는 정도를 계산합니다.
- 눈꺼풀과 속눈썹에는 눈 감기 변형의 13.5%를 적용해 평상시 눈을 조금 내립니다. 입술 경계와 턱선은 눈을 감을 때도 같은 모양을 유지합니다.
- `tailor_jacket`은 팔꿈치와 소매 끝, 허리의 주름을 옷 표면을 따라 만듭니다. `style_hair`는 세 단계 모두에서 가르마와 앞머리 윤곽을 조정합니다.
- `fringe`는 가장 가까운 단계에만 앞머리 잔가닥을 추가합니다. 두 번째 UV 타일에 가닥의 너비와 길이 방향을 기록해 `hero-mat.js`에서 끝을 부드럽게 처리합니다. 이 단계는 게임용 메시를 만들 때 적용되므로 정면과 옆모습은 `hero_shots.mjs`로 확인합니다.
- 텍스처: 입술은 피부보다 조금 짙은 장밋빛 갈색, 입 안은 짙은 적갈색, 홍채는 붉은 기 없는 짙은 갈색입니다.
- 자산: `young_asian_male` 피부, `high-poly` 눈(`brown`), `eyebrow010`, `eyelashes01`, `short02`, `male_casualsuit05`, `shoes05`. 옷의 delete group이 옷 아래 몸을 지웁니다.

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
- 거리별 삼각형 수는 39,279개, 7,204개, 2,398개입니다.
- 텍스처를 포함한 파일 크기는 약 3.90 MB이며 이 중 GLB가 2.10 MB입니다.

## 확인

- `node tests/character.mjs`: 파일, 상세도, 깜빡임, 관절 이름, 팔다리 정점이 제 뼈 위에 있는지를 봅니다.
- `node tests/character-browser.mjs`: 실제 페이지에서 피부·머리 색, 정면 얼굴 색, 동작, 차 타고 내리기를 봅니다.
- 검사의 한계: 얼굴이 동양인 얼굴인지는 검사로 가릴 수 없습니다. 피부색 단언은 밝은 웜톤이면 누구든 통과합니다. 얼굴 생김새는 `FACE`와 macro 값(아시아 1.0), 그리고 사진을 직접 보는 것으로만 확인합니다.
- `node tools/hero_shots.mjs --base <url> --out <dir>`: 얼굴과 전신 사진을 찍습니다.
  - 얼굴 사진(`face`, `three_quarter`, `profile`, `mouth`)은 머리 뼈의 위치와 방향에 맞춰 찍습니다. 서 있는 동작이 머리를 15도쯤 돌리고 7도쯤 기울이기 때문입니다. 찍을 때 머리가 몸에서 돌아간 각도를 함께 출력합니다.
  - 눈은 사진 카메라 쪽을 봅니다. `--bodyframe`을 주면 예전처럼 몸 방향으로 찍습니다.
- `node tools/hero_perf.mjs --urls <old>,<new>`: 3인칭 프레임 시간을 비교합니다.
