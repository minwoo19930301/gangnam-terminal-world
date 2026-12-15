# 보행자·방문객

거리를 걷는 사람(`js/pedestrians.js`)과 장소 모듈이 세운 사람(`K.person`, `js/visitors.js`)이 쓰는 모델입니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.

`node tools/bake_people.mjs`가 GTA-Times-Square 저장소의 보행자 18명을 굽습니다(`--src`로 원본 저장소 위치를 줍니다). 결과는 아래와 같습니다.

- `people.bin`: 사람마다 가까운 메시(1,600~1,800 삼각형)와 먼 메시(360~460 삼각형), 그리고 모두가 함께 쓰는 동작입니다. 동작은 걷기 24프레임, 서 있기 64프레임, 앉기 4프레임이고 22개 뼈의 3×4 행렬입니다.
- `people.json`: 사람마다 성별, 머리 모양, 상의 종류, 원본의 역할별 색, 키를 적은 목록입니다.
- `p<번호>.png`: 256 px 텍스처입니다. 피부는 칠한 색 그대로이고, 옷과 머리는 회색 명암입니다.

게임(`js/crowd.js`)은 모든 사람을 GPU에서 스키닝하고 사람마다 색을 따로 줍니다. 피부는 칠한 피부색에 배수를 곱하고, 옷과 머리는 명암에 색을 곱합니다. 색은 `js/people-look.js`가 정합니다.

## 반포 거리와 실내 인물

거리의 보행자와 매장의 손님, 직원이 여섯 모델을 함께 씁니다. Blender에서 MPFB로 체형과 얼굴이 다른 인물 여섯 명을 만든 뒤 얼굴과 헤어라인, 옷의 실루엣을 각각 다듬었습니다. 모두 같은 보행용 뼈대를 씁니다.

- 지호(`seoul-m01`)는 옆으로 넘긴 머리에 줄무늬 오픈 칼라 셔츠와 데님, 운동화를 착용합니다.
- 은서(`seoul-f01`)는 단발머리에 단추가 달린 V넥 카디건을 입습니다.
- 재민(`seoul-m02`)은 목을 덮는 니트 차림이며 가까이서 보면 안경테와 다리가 보입니다.
- 수진(`seoul-f02`)은 머리를 옆으로 넘기고 세로줄 블라우스와 스커트, 앵클부츠를 착용합니다.
- 동호(`seoul-m03`)는 머리를 뒤로 빗어 넘겼고 넥타이와 수트, 구두를 착용합니다.
- 유리(`seoul-f03`)는 뒤로 머리를 묶고 가로줄 니트와 통이 넓은 바지를 입습니다.

`js/seoul-wardrobe.js`에 모델별로 다섯 가지 색 조합을 지정합니다. 배낭과 쇼핑백은 `js/people-carry.js`에서 만들어 인물 메시와 한 번에 그립니다. 손이 움직일 때 쇼핑백은 손잡이를 중심으로 약하게 기울어집니다. 유니폼 색을 지정한 직원과 좌석에 앉은 손님에게는 소지품이 표시되지 않습니다. 좌석에는 바지 차림을 배치하고 손을 허벅지 쪽으로 내립니다. 운전자도 지호 모델을 사용하며, 운전 자세는 기존 동작을 유지합니다.

[편집용 Blender 원본](seoul-midseason.blend)은 게임에 쓰이는 여섯 명의 근거리·원거리 메시와 22개 가중치 그룹을 담습니다. Blender 5.2.2에서 [MPFB 2.0.18 및 시스템 자산](../../../tools/HERO.md#보행자-제작용-mpfb-준비)을 설치한 뒤 아래 두 단계를 실행합니다. 첫 단계는 여섯 명의 얼굴과 체형, 옷, 공용 텍스처를 만들고 모델별 눈높이를 `street-people.json`의 `eyeY`에 기록합니다. 기존 인물 파일 없이도 실행할 수 있습니다. 두 단계 모두 `COMMUTER_OUT`으로 별도 출력 폴더를 지정할 수 있습니다.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/blender_banpo_commuters.py
blender -b --factory-startup --python-exit-code 1 -P tools/blender_commuter_detail.py
```

첫 단계의 `fit_head`는 귀에서 옷깃 안쪽까지 이어지는 MPFB 피부 메시를 유지합니다. 인물별로 눈의 중심을 기준 삼아 눈매, 콧등과 코끝, 입술의 위치, 광대와 턱의 폭을 조정합니다. `sculpt_head`는 근거리와 원거리 메시를 따로 단순화한 뒤 MakeHuman 피부의 색을 UV 좌표별로 읽어 입술과 볼의 색을 보정하고 정점에 저장합니다. 눈꺼풀 뒤에는 별도의 볼록한 안구 표면을 넣습니다. 눈을 깜빡이면 위아래 눈꺼풀이 같은 곡선을 향해 움직입니다. 게임에서는 피부 결, 눈썹, 홍채와 눈의 반사광을 계산합니다.

`street-people.json` 형식은 버전 2입니다. 얼굴과 귀(`role=0`)에서는 16비트 UV 두 칸에 정점색 sRGB 세 바이트와 눈꺼풀 이동 거리 한 바이트를 보관합니다. 거리 값은 128을 빼고 16으로 나누면 mm 단위가 됩니다. 눈(`role=7`)에는 각막 중심에서 잰 좌표를 사용합니다. Blender 원본은 정점색을 `Face color`, 이동 거리를 `Blink mm`로 표시합니다.

마지막 단계에서는 근거리·원거리 메시의 머리카락, 옷, 몸에 대해 정점마다 48개 방향의 주변 가림을 계산해 `street-occlusion.bin`에 굽습니다. 얼굴과 눈은 정점색과 게임의 조명으로 명암을 냅니다. 메시나 UV를 바꾸면 두 단계를 모두 실행한 뒤 `tests/commuter-detail.mjs`로 눈과 눈꺼풀을 확인합니다.

웹에서는 `street-occlusion.bin`과 `street-people.{bin,json,png}`를 읽습니다. 보행자는 25m 밖에서 원거리 모델로, 20m 안에서 근거리 모델로 전환합니다. 고정 방문객은 묶음별로 24m에서 전환합니다. 모델 파일이나 텍스처를 읽지 못하면 기존 모델을 대신 불러옵니다.

## 검증

```sh
node tests/seoul-wardrobe.mjs
node tests/commuter-detail.mjs
node tests/people-look.mjs
node tests/visitor-view.mjs
node tests/people-browser.mjs
node tests/seoul-wardrobe-browser.mjs
```
