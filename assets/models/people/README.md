# 보행자·방문객

거리를 걷는 사람(`js/pedestrians.js`)과 장소 모듈이 세운 사람(`K.person`, `js/visitors.js`)이 쓰는 모델입니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.

`node tools/bake_people.mjs`가 GTA-Times-Square 저장소의 보행자 18명을 굽습니다(`--src`로 원본 저장소 위치를 줍니다). 결과는 아래와 같습니다.

- `people.bin`: 사람마다 가까운 메시(1,600~1,800 삼각형)와 먼 메시(360~460 삼각형), 그리고 모두가 함께 쓰는 동작입니다. 동작은 걷기 24프레임, 서 있기 64프레임, 앉기 4프레임이고 22개 뼈의 3×4 행렬입니다.
- `people.json`: 사람마다 성별, 머리 모양, 상의 종류, 원본의 역할별 색, 키를 적은 목록입니다.
- `p<번호>.png`: 256 px 텍스처입니다. 피부는 칠한 색 그대로이고, 옷과 머리는 회색 명암입니다.

게임(`js/crowd.js`)은 모든 사람을 GPU에서 스키닝하고 사람마다 색을 따로 줍니다. 피부는 칠한 피부색에 배수를 곱하고, 옷과 머리는 명암에 색을 곱합니다. 색은 `js/people-look.js`가 정합니다.

## 반포 거리와 실내 인물

거리의 보행자와 매장의 손님, 직원이 여섯 모델을 함께 씁니다. MPFB에서 얼굴과 머리카락을 각각 맞춘 뒤 같은 보행용 뼈대에 연결했습니다.

- 지호(`seoul-m01`)는 옆으로 넘긴 머리에 오픈 칼라 셔츠와 데님, 운동화를 착용합니다.
- 은서(`seoul-f01`)는 단발머리에 단추가 달린 카디건을 입습니다.
- 재민(`seoul-m02`)은 니트 차림이며 가까이서 보면 안경테와 다리가 보입니다.
- 수진(`seoul-f02`)은 긴 머리에 세로줄 블라우스와 스커트, 앵클부츠를 착용합니다.
- 동호(`seoul-m03`)는 머리를 뒤로 빗어 넘겼고 넥타이와 수트, 구두를 착용합니다.
- 유리(`seoul-f03`)는 짧은 머리에 가로줄 긴팔 상의를 입습니다.

`js/seoul-wardrobe.js`에 모델별로 다섯 가지 색 조합을 지정합니다. 배낭과 쇼핑백은 `js/people-carry.js`에서 만들어 인물 메시와 한 번에 그립니다. 손이 움직일 때 쇼핑백은 손잡이를 중심으로 약하게 기울어집니다. 유니폼 색을 지정한 직원과 좌석에 앉은 손님에게는 소지품이 표시되지 않습니다. 좌석에는 바지 차림을 배치하고 손을 허벅지 쪽으로 내립니다. 운전자는 원래 `people.bin`의 p56과 운전 자세를 유지합니다.

[편집용 Blender 원본](seoul-midseason.blend)은 게임에 쓰이는 여섯 명의 근거리·원거리 메시와 22개 가중치 그룹을 담습니다. Blender 4.3 이상과 해당 Python 환경의 Pillow, [MPFB 2.0.18 및 시스템 자산](../../../tools/HERO.md)을 설치한 뒤 아래 세 단계를 순서대로 실행합니다. 첫 단계만 실행하면 교체 전 중간본이므로 배포하지 않습니다.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/blender_seoul_midseason.py
blender -b --factory-startup --python-exit-code 1 -P tools/blender_banpo_commuters.py
blender -b --factory-startup --python-exit-code 1 -P tools/blender_commuter_detail.py
```

마지막 단계는 기존 MPFB의 CC0 피부 텍스처 세 종류에서 얼굴 부분을 따로 모아 `street-portraits.jpg`로 저장하고, 근거리·원거리 메시를 대상으로 정점마다 48개 방향의 주변 가림을 계산해 `street-occlusion.bin`에 굽습니다. MPFB 데이터 경로가 다르면 `MPFB_DATA` 환경 변수로 `skins` 폴더를 포함하는 상위 경로를 지정하세요. 메시나 UV를 바꾸면 이 파일들도 다시 생성하고 `js/crowd.js`의 `faceTiles`가 일치하는지 확인합니다.

웹에서는 이 두 파일과 `street-people.{bin,json,png}`를 읽습니다. 보행자는 25m 밖에서 원거리 모델로, 20m 안에서 근거리 모델로 전환합니다. 고정 방문객은 묶음별로 24m에서 전환합니다. 모델 파일이나 텍스처를 읽지 못하면 기존 모델을 대신 불러옵니다.

## 검증

```sh
node tests/seoul-wardrobe.mjs
node tests/commuter-detail.mjs
node tests/people-look.mjs
node tests/visitor-view.mjs
node tests/people-browser.mjs
node tests/seoul-wardrobe-browser.mjs
```
