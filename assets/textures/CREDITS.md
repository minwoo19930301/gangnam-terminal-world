# 도로 재질

차도 재질 두 장은 `node tools/bake_road.mjs`로 생성합니다.
`roads/aggregate.jpg`에는 폭 2.56m의 아스팔트에 섞인 세 가지 크기의 골재를,
`roads/repairs.jpg`에는 폭 18m의 도로 보수 흔적과 균열을 담았습니다.
보수 위치와 형태는 절차적으로 생성했습니다.

`js/street-materials.js`에서는 보도용 화강석 판재(60×30cm), 터미널 앞
정사각 보도블록(30×30cm), 경계석과 차선 도색을 코드로 그립니다.

비교용으로 보관한 `asphalt_02_diff_1k.jpg`는 Rob Tuytel의 [Asphalt 02](https://polyhaven.com/a/asphalt_02)
1K 디퓨즈 원본입니다. [Poly Haven CC0](https://polyhaven.com/license)으로 공개된 재질이며
현재 게임에서는 불러오지 않습니다.
