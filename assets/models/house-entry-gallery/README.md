# 하우스 오브 신세계 1층 입구

식당 고량주관이 공개한 방문 영상의 1분 43초부터 1분 57초 사이에 옅은 석재 바닥과 적갈색 벽, 천장 가장자리의 검은 홈, 모퉁이 식재가 보인다. 입구 벽의 패널과 걸레받이, 가느다란 펜던트, 풀잎과 양치 잎을 Blender로 모델링했다. 석판 크기와 금속 색, 식물 종류와 등 간격은 영상을 바탕으로 재구성했다. [고량주관 현장 영상](https://www.youtube.com/watch?v=Jf7mLMraflc&t=103s) · [신세계 강남점 식당 안내](https://deptmapp.shinsegae.com/store/restaurant.do?storeCd=SC00002)

![일반 게임에서 같은 야간 시점의 입구와 모퉁이 비교](comparison.jpg)

[편집용 Blender 원본](vestibule.blend)에서 입구는 **HouseEntryGallery**, 경사진 바닥과 천장은 **HouseEntryRampBay** 컬렉션에 있다. 경사 패널 여섯 구간은 같은 모델을 공유한다. 입구 GLB는 196,604바이트이고 경사 구간 GLB는 7,688바이트다.

게임 지도에서 **하우스 오브 신세계 입구**를 찾아 들어갈 수 있다. 밤에 가장 어두웠던 방향의 화면 중앙 밝기는 같은 시점과 설정에서 18.5에서 58.1로 올랐다(회색조 0~255). 지상 입구를 왕복하는 동안 두 파일을 한 번씩 불러왔고, 1M 아트 앤 라이프 지도 도착점에서 두 파일의 요청은 없었다.

### 모퉁이를 돌면 보이는 진열창

고량주관 영상 1분 53초에서 54초 사이, 식재 앞 모퉁이를 돌면 청동색 벽의 세로 진열창 세 칸이 보인다. 위에는 둥근 나무 면, 아래에는 병 바닥이 줄지어 있고 선반 앞단에 가는 반사가 맺힌다. 이 모습을 돌출 몰딩, 안쪽 조명, 나무 널판 이음과 병 바닥으로 구성했다. 통의 용도와 크기, 진열 수량은 추정했다. 입구와 경사로의 금속 반사와 석재 무늬는 게임 조명에 맞춰 표현했다. [고량주관 영상 1분 53초](https://www.youtube.com/watch?v=Jf7mLMraflc&t=113s)

![동일한 1층 모퉁이에서 본 진열창, 왼쪽은 변경 전](wine-windows.jpg)

### B1 푸드홀 라운지

신세계그룹의 아트리움 사진에는 목재가 감싸는 올리브색 의자와 금속 받침, 세로로 누빈 적갈색 소파, 옅은 격자 러그와 꽃을 얹은 원형 석재 테이블이 보인다. 의자 폭, 나무판 분할 수, 가죽의 누빔 간격과 꽃 크기는 기존 좌석·보행 공간에 맞춰 추정했다. [신세계그룹 현장 사진](https://www.shinsegaegroupnewsroom.com/house-of-shinsegae/) · [좌석 근접 사진](https://images.shinsegaegroupnewsroom.com/wp-content/uploads/2025/08/go-hyundai-department-store-and_3.png)

![같은 라운지 좌석에서 본 변경 전과 후](lounge-seats.jpg)

편집 원본은 `lounge.blend`의 `HouseFoodHallTubChair`와 `HouseFoodHallSofa`다. `lounge.py`가 원본과 두 GLB를 함께 만든다. 의자 8개는 16,960바이트 모델 하나, 소파 8개는 35,376바이트 모델 하나를 공유한다. 일반 게임에서 스위트 파크 쪽 푸드홀 도착점에서 아트리움까지 걸어서 왕복했을 때 각 파일을 한 번씩 요청했다.
