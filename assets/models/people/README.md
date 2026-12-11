# 보행자·방문객

거리를 걷는 사람(`js/pedestrians.js`)과 장소 모듈이 세운 사람(`K.person`, `js/visitors.js`)이 쓰는 모델입니다. 출처와 라이선스는 [CREDITS.md](CREDITS.md)에 있습니다.

`node tools/bake_people.mjs`가 GTA-Times-Square 저장소의 보행자 18명을 굽습니다(`--src`로 원본 저장소 위치를 줍니다). 결과는 아래와 같습니다.

- `people.bin`: 사람마다 가까운 메시(1,600~1,800 삼각형)와 먼 메시(360~460 삼각형), 그리고 모두가 함께 쓰는 동작입니다. 동작은 걷기 24프레임, 서 있기 64프레임, 앉기 4프레임이고 22개 뼈의 3×4 행렬입니다.
- `people.json`: 사람마다 성별, 머리 모양, 상의 종류, 원본의 역할별 색, 키를 적은 목록입니다.
- `p<번호>.png`: 256 px 텍스처입니다. 피부는 칠한 색 그대로이고, 옷과 머리는 회색 명암입니다.

게임(`js/crowd.js`)은 모든 사람을 GPU에서 스키닝하고 사람마다 색을 따로 줍니다. 피부는 칠한 피부색에 배수를 곱하고, 옷과 머리는 명암에 색을 곱합니다. 색은 `js/people-look.js`가 정합니다.

## 반포 거리 보행자: 봄·가을

길을 걷는 인물은 봄·가을에 입는 데님 재킷, 카디건, 얇은 니트, 오버셔츠, 경량 재킷, 스트라이프 긴팔 6종입니다. 겨울옷 메시를 입혀서 색만 바꾼 것이 아니라, 이 저장소의 고해상도 [MakeHuman 기반 얼굴·손·운동화와 의상 자료](../../characters/minjun/CREDITS.md)를 바탕으로 몸과 머리 모양을 바꾸고, 일부 상의와 머리 메시를 새로 Blender에서 만들었습니다. 니트·카디건·스트라이프의 몸판과 소매는 실제 진동 둘레를 정점으로 연결했습니다. 목둘레, 밑단, 양 소맷부리만 열린 이음새입니다. 세 보행자에는 공개된 MakeHuman 단발·가르마 숏컷·포니테일 메시를 각각 두피에 맞췄습니다. 기존 머리카락 위에 덧붙이지 않습니다. 경량 재킷과 오버셔츠의 주머니와 밑단도 각각 얇게 조형했습니다. 체형에 맞춰 턱·볼·입술을 다듬고 변형된 면에 맞춰 조명용 법선을 다시 계산합니다. 여성 보행자 셋에는 MakeHuman의 별도 피부 텍스처를 씁니다. 손가락은 걷는 자세에 맞게 편하게 구부려 굽습니다. 실물 인물 스캔은 아닙니다.

- [편집용 Blender 원본](seoul-midseason.blend). 재생성: `blender -b -t 2 --factory-startup --python-exit-code 1 --python tools/blender_seoul_midseason.py -- --blend assets/models/people/seoul-midseason.blend`.
- 웹 모델 형태와 공용 텍스처: `street-people.{bin,json,png}`. `js/seoul-wardrobe.js`는 상의와 하의를 짝지어 색을 고릅니다. 기존 22본 걷기와 대기 동작, 높이 스케일과 인스턴스 배치를 유지합니다. 25 m 밖에서 원거리 모델로, 20 m 안에서 가까운 모델로 돌아옵니다. 옷이 먼 곳에서도 같은 색으로 보입니다.
- 문 앞에 고정해 놓은 손님·직원과 차량 운전자는 기존 `people.bin` 모델을 유지합니다.
- 확인: `node tests/seoul-wardrobe.mjs`, `node tests/people-look.mjs`, `node tests/seoul-wardrobe-browser.mjs` (`GANGNAM_BROWSER`로 Chromium을 지정할 수 있음).
