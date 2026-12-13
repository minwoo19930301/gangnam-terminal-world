# 스위트 파크 디저트 홀 기둥

신세계 사진에서 디저트 진열대 옆의 크림색 타일 기둥은 서로 만나는 아치를 받친다. 기단과 기둥머리는 짙은 금속색이고, 세로 홈 옆에는 원반 두 개를 포갠 벽등이 달려 있다. 게임에서도 기존 아치가 만나는 세 곳에 이 형태를 넣었다. 높이 3.5m와 간격은 게임의 천장과 통로에 맞춘 근사값이다. [신세계그룹 뉴스룸 현장 기사](https://www.shinsegaegroupnewsroom.com/go-field-life-dessert-renewal-2/) · [기둥과 디저트 매대 사진](https://images.shinsegaegroupnewsroom.com/wp-content/uploads/2025/09/ss3_image_68c8e1040f114.png)

게임 주소는 `#/centralcity/B1?destination=sweet-park`이다. 매대 옆에서 기둥머리와 벽등을 보려면 `#/centralcity/B1?p=-45.439,-6,79.541,-158.661`을 연다. [두 시점의 수정 전후 화면](comparison.jpg)

원본은 `pier.blend`의 `SweetParkArcadePier` 컬렉션이다. 이 폴더에서 `blender -b pier.blend --python-exit-code 1 -P export.py`를 실행하면 게임용 모델이 갱신된다. 게임에서는 기둥 세 개가 같은 모델을 공유한다.

## 디저트 홀의 천장과 냉장 매대

[신세계그룹 현장 사진](https://images.shinsegaegroupnewsroom.com/wp-content/uploads/2025/09/ss3_image_68c8e1040f114.png)에서 기둥머리 위로 두 줄의 타일 띠가 갈라지고 그 사이로 금속 홈과 밝은 간접등이 이어진다. 7×7 격자에서 승강장과 보행 동선에 걸리는 한 칸을 제외한 48칸에 같은 아치 한 개를 반복했다. 면마다 타일 이음과 구리색 단면을 모델링하고, 회반죽에 번지는 빛을 정점 색으로 저장했다. 간접등 아래의 밝기는 실내에서 낮·밤 모두 유지된다. 아치 폭과 매입등 간격, 동측 식당 뒷벽의 목공은 기존 게임 공간과 사진 비례에 맞춘 추정이다.

![지도 도착점과 기둥 앞에서 본 변경 전과 후](hall-pass.jpg)

왼쪽은 변경 전, 오른쪽은 변경 후다. 1280×800 고정 해상도에서 지도 도착점의 장면 전체 렌더링 호출은 677회에서 663회, 삼각형은 1,510,923개에서 1,424,941개로 줄었다. 기둥 앞의 수평에 가까운 시점은 652회에서 640회로 바뀌었다. 한 시점의 비교라서 다른 기기나 이동 중의 프레임 속도를 보장하지 않는다.

까눌레의 홈, 망고 타르트의 과육과 크림, 초콜릿의 주름 종이, 크루아상의 말린 결을 접시 단위로 만들었다. 크라눌레·시즈니크·삐아프·레브두와 팝업을 합쳐 총 157접시다. 물량과 맛의 조합, 팝업 상품은 장면을 위한 예시다. [크라눌레 제품 보도](https://member.newspim.com/news/view/20260903000874) · [시즈니크 실물 방문 기록](https://superchart.com/ko/%40jamsil-worn-compact/seasonique-sweet-park-mango-cake/) · [삐아프 강남점](https://www.diningcode.com/profile.php?rid=foUzyVb41IVa) · [레브두 강남점](https://www.diningcode.com/profile.php?rid=YH3apqkVU9gq)

![왼쪽 위부터 크라눌레, 시즈니크, 삐아프, 레브두](plate-pass.jpg)

### 원본과 재현

이 폴더에서 두 원본을 편집한 후 아래와 같이 내보낸다. 천장은 29m, 접시는 매대 중심 7.5m 안에서 시야에 들어오면 상세 파일을 읽는다. 아치 한 칸의 파일은 60,036바이트이고, 접시는 상품별로 하나씩 네 파일을 공유한다. 케이크 전문점과 셰프스 스테이지는 각자 원래의 매대 모델을 사용한다.

```sh
blender -b ceramic-vault.blend --python-exit-code 1 -P export_vault.py
blender -b dessert-plates.blend --python-exit-code 1 -P export_pastries.py
node check.mjs --gpu
```

`check.mjs`는 야간에 7곳을 열어 층, 오류, 요청 횟수, 원본과 응답 바이트 일치를 확인한다. `SITE` 환경 변수를 뒤에 슬래시가 붙은 배포 주소로 지정하면 공개 게임에서도 같은 검사를 수행한다.
