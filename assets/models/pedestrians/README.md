# 보행자·방문객 캐릭터

Quaternius의 CC0 캐릭터 6종(남 3, 여 3)입니다. 출처는 [Poly Pizza](https://poly.pizza/u/Quaternius)의 "Man", "Man in Long Sleeves", "Man in Suit", "Woman", "Woman Casual", "Woman in Dress"이고, 라이선스는 CC0 1.0(퍼블릭 도메인)입니다. 원본 GLB는 `source/` 에 있습니다.

`node tools/bake_pedestrians.mjs` 가 원본에서 `crowd.json`·`crowd.bin` 을 만듭니다. 캐릭터마다 프리미티브를 하나로 합치고, 재질 색을 정점 색으로, 옷·머리·피부 역할을 정점마다 기록합니다. Walk·Idle·Sitting 애니메이션은 3×4 뼈 행렬로 구워 둡니다. 게임(`js/crowd.js`)은 이 행렬로 GPU에서 스키닝하므로, 사람이 몇 명이든 캐릭터 종류마다 한 번만 그립니다.
