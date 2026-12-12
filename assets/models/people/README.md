# 보행자·방문객

거리를 걷는 사람(`js/pedestrians.js`)과 장소 모듈이 세운 사람(`K.person`, `js/visitors.js`)이 쓰는 모델입니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.

`node tools/bake_people.mjs`가 GTA-Times-Square 저장소의 보행자 18명을 굽습니다(`--src`로 원본 저장소 위치를 줍니다). 결과는 아래와 같습니다.

- `people.bin`: 사람마다 가까운 메시(1,600~1,800 삼각형)와 먼 메시(360~460 삼각형), 그리고 모두가 함께 쓰는 동작입니다. 동작은 걷기 24프레임, 서 있기 64프레임, 앉기 4프레임이고 22개 뼈의 3×4 행렬입니다.
- `people.json`: 사람마다 성별, 머리 모양, 상의 종류, 원본의 역할별 색, 키를 적은 목록입니다.
- `p<번호>.png`: 256 px 텍스처입니다. 피부는 칠한 색 그대로이고, 옷과 머리는 회색 명암입니다.

게임(`js/crowd.js`)은 모든 사람을 GPU에서 스키닝하고 사람마다 색을 따로 줍니다. 피부는 칠한 피부색에 배수를 곱하고, 옷과 머리는 명암에 색을 곱합니다. 색은 `js/people-look.js`가 정합니다.

## 반포 거리 보행자: 봄·가을

세 명은 MPFB에서 별도로 생성한 인물입니다. 각각 얼굴 타깃과 체격, 의상, 신발, 머리카락을 따로 지정하고 같은 보행 리그에 맞춥니다. 실제 인물 스캔은 아닙니다.

- 지호(`seoul-m01`): 20대, 옆으로 넘긴 머리, 오픈 칼라 셔츠와 데님, 운동화. 셔츠와 바지는 한 벌의 메시입니다.
- 수진(`seoul-f02`): 30대, 긴 머리, 세로줄 블라우스와 스커트, 앵클부츠. 다리 움직임에 맞춰 스커트 밑단의 여유를 늘렸습니다.
- 동호(`seoul-m03`): 50대, 짧게 빗어 넘긴 머리, 넥타이와 수트, 구두. 셔츠와 라펠이 가까워도 같은 색이 번지지 않게 UV 연결을 구분합니다.
- 나머지 카디건·니트·스트라이프 긴팔 세 명은 [민준 원본](../../characters/minjun/CREDITS.md)을 변형한 모델입니다. 상의의 몸판과 소매를 실제로 연결했고 목둘레, 밑단, 양 소맷부리만 열려 있습니다.

[편집용 Blender 원본](seoul-midseason.blend)은 게임에 쓰이는 여섯 명의 근거리·원거리 메시와 22개 가중치 그룹을 담습니다. Blender 4.3.2, Pillow 11.1.0, [MPFB 2.0.18 및 시스템 자산](../../../tools/HERO.md)을 설치한 뒤 아래 두 단계를 순서대로 실행합니다. 첫 단계만 실행하면 교체 전 중간본이므로 배포하지 않습니다.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/blender_seoul_midseason.py
blender -b --factory-startup --python-exit-code 1 -P tools/blender_banpo_commuters.py
```

- 웹 모델 형태와 공용 텍스처: `street-people.{bin,json,png}`. `js/seoul-wardrobe.js`는 상의와 하의를 짝지어 색을 고릅니다. 기존 22본 걷기와 대기 동작, 높이 스케일과 인스턴스 배치를 유지합니다. 25 m 밖에서 원거리 모델로, 20 m 안에서 가까운 모델로 돌아옵니다. 옷이 먼 곳에서도 같은 색으로 보입니다.
- 문 앞에 고정해 놓은 손님·직원과 차량 운전자는 기존 `people.bin` 모델을 유지합니다.
- 확인: `node tests/seoul-wardrobe.mjs`, `node tests/people-look.mjs`, `node tests/seoul-wardrobe-browser.mjs` (`GANGNAM_BROWSER`로 Chromium을 지정할 수 있음).
