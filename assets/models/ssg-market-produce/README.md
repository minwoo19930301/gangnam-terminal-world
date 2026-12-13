# 신세계 마켓 제철 과일 진열대

![강남점 지하 1층 마켓 입구와 진열대의 게임 화면 비교](comparison.jpg)

신세계백화점 강남점 지하 1층 마켓 개장 사진에는 모서리를 접은 짙은 목재 진열대와 액자 모양의 장식 패널, 바닥 가까이에 둘러친 황동 봉, 색깔별로 쌓은 과일이 보인다. 이 네 가지를 기존 입구 안쪽의 진열대 두 자리에 맞춰 모델링했다. 목재 패널의 꽃무늬와 사과·배·감귤·자두의 배열은 사진을 바탕으로 구성했다. 진열대 치수와 배치는 기존 게임 도면을 따랐으며 실제 매대의 실측값과 재고는 확인되지 않았다. [신세계그룹 뉴스룸 개장 보도자료](https://www.shinsegaegroupnewsroom.com/shinsegae-market-new-standard-opening/) · [공식 강남점 개장 사진](https://images.shinsegaegroupnewsroom.com/wp-content/uploads/2025/08/shinsegae-market-new-standard-opening.png)

비교 사진은 왼쪽이 수정 전, 오른쪽이 수정 후다. 위는 동측 입구, 아래는 매대에 다가선 시점이다. [입구 시점](https://minwoo19930301.github.io/gangnam-terminal-world/?pitch=-5.73#/shinsegae/B1?p=-60.70116,-6,25.7314,111.264) · [진열대 시점](https://minwoo19930301.github.io/gangnam-terminal-world/?pitch=-16.616#/shinsegae/B1?p=-64.17775,-6,26.67663,86.107)

## 입구에서 본 과일과 바구니

![같은 통로에서 본 기존 매대와 표면 및 상단 진열을 보강한 매대](aisle-comparison.jpg)

왼쪽은 기존 화면, 오른쪽은 같은 자리에서 본 수정 화면이다. 공식 개장 사진 양옆의 낮은 검은 경사 진열판에는 노란 과일이 얹혀 있고, 2월 공개 사진의 매대 옆에는 둥근 바구니가 모여 있다. 게임에서는 기존 두 매대 위에 경사 진열판과 바나나 송이를 놓고, 통로 쪽 원통 자리에 짠 바구니를 배치했다. 매대 폭과 위치는 이전 모델을 따랐다. 상단 과일의 품종과 수량, 목재·섬유의 종류는 추정했다. [신세계그룹 개장 사진](https://images.shinsegaegroupnewsroom.com/wp-content/uploads/2025/08/shinsegae-market-new-standard-opening.png) · [신세계 제공 입구 사진](https://cdn.bizwatch.co.kr/news/photo/2025/02/27/80471a6781bc74f5e9c4cb362edd51d3.jpg)

사과의 움푹한 꼭지와 줄무늬, 배의 갈색 점, 감귤 껍질과 자두의 하얀 과분은 목재 결·바구니 짜임과 함께 384×384 텍스처 한 장에 담았다. 과일 아랫면은 이웃한 과일과 맞닿는 곳의 그늘을 반영했다. 상세 GLB는 124,824바이트에서 282,136바이트로 늘었고 삼각형은 21,726개에서 18,607개로 줄었다. 두 매대는 같은 메시와 텍스처를 공유하며 한 번에 그린다.

## 제작과 배치

`fruit-island.blend`의 `MarketProduceIsland` 컬렉션에서 목공, 발받침, 패널과 네 종류의 과일을 나눠 편집할 수 있다. 게임은 두 매대를 한 번에 그린다. 카메라에 들어온 매대가 19m 이내이면 상세 모델을 한 번 내려받으며, 22m를 넘어가면 간단한 모형으로 전환한다. 월드 좌표와 회전값은 [camera.json](camera.json)에 있다.

편집 후 프로젝트 루트에서 다음 명령으로 게임 파일을 내보낸다.

```sh
blender -b assets/models/ssg-market-produce/fruit-island.blend -P assets/models/ssg-market-produce/export.py
```
