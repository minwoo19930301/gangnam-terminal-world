# 고속터미널역 좌석과 르본시티 진열대

편집 파일은 [display-and-seating.blend](display-and-seating.blend)입니다. 역 좌석은 발판·받침 기둥·공용 가로보·성형 좌판·손잡이로 나눴습니다. 르본시티의 진열대에는 검은 벨벳, 목걸이 받침 두 개와 계단형 반지 쿠션을 배치했습니다. 유리장 안의 개별 상품과 좌석의 세부 단면은 사진과 기존 게임 모델의 비례에 맞춘 재현입니다.

[게임 화면](preview.jpg)

역 좌석을 내보낼 때는 아래 명령을 사용하고, 이어서 아래 귀금속 전용 명령으로 진열장의 정점 색을 복원합니다.

```sh
blender --factory-startup -b assets/models/concourse-jewelry/display-and-seating.blend -P assets/models/architectural-retail/export.py
```

## 강남귀금속타운 1층

[같은 시점 비교](compare.jpg)에서 왼쪽은 기존 화면, 오른쪽은 교체한 진열장이다. 윗줄은 홍보석 매대, 아래는 입구에서 바라본 중앙 통로다. [방문자가 촬영한 매대와 벽장](https://robotisart.tistory.com/entry/고속터미널-강남귀금속타운-결혼-예물-다이아반지-다이아목걸이-다이아귀걸이-다이아셋트-가격)에서 보이는 경사진 반지판, 촘촘한 목걸이 카드, 선반 아래 조명과 목재 칸막이를 기준으로 만들었다. 사진에 담긴 한 점포의 구성을 59개 점포의 공통 집기로 사용했다. 상품 수와 색, 점포별 위치는 추정이다. 앞쪽 두 패드는 기존 상점별 상품을 올리는 자리다.

`display-and-seating.blend`의 `JewelryTray`를 편집한 뒤 이 폴더에서 `blender -b display-and-seating.blend --python-exit-code 1 -P export.py`로 내보낸다. 목걸이 카드의 위아래 밝기는 Cabinet 정점 색에 저장한다. 의자와 매대 밑에 놓인 부드러운 그림자는 같은 256×128 텍스처 한 장을 쓴다. 같은 열의 이웃 매대는 최대 네 곳까지 한 번에 그린다. 시야에 들어온 진열장 묶음의 중심에서 10m 안쪽으로 들어오면 상세 메시 한 개를 공유하고 12m 밖에서 단순 진열대로 복귀한다.
