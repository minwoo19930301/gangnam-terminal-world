# 다이소 강남고속버스터미널점 지하 1층 안내도

1번 출입구 안에서 긴 통로를 바라보면, 천장에 매달린 흰 안내도의 붉은 테와 현위치 표시가 보인다. 고투몰 쪽으로 걷는 면에서는 고투몰 방향 화살표가 위를 가리킨다. 돌아서 경부선 쪽으로 걸으면 반대 면에서 경부선 화살표가 위를 가리킨다. [1번 출입구 안내도 앞에서 보기](https://minwoo19930301.github.io/gangnam-terminal-world/#/gyeongbu/B1?p=167.451,-4,-115.040,-69.19,25)

![1번 출입구 안에서 본 낮의 안내도](gate-1-day.jpg)

2026년 4월 6일 이 지점의 방문 사진에서 GATE1 현위치, GATE3에서 갈라지는 주방·수납·디즈니 세 구역, GATE4 출구와 경부선·고투몰 화살표를 읽어 인쇄면을 다시 그렸다. 게임의 2번·3번 안내도에는 각 게이트의 현위치를 넣었다. 양면의 화살표는 게임 통로의 진행 방향을 따른다. 부착 좌표와 치수, 뒤쪽 인쇄면은 재구성한 값이다. [매장 방문 사진](https://noopy0402.tistory.com/464) · [네이버 지도 지점](https://map.naver.com/p/entry/place/931234931)

![2번 안내도를 등지고 지나 돌아본 밤의 실내](gate-2-night.jpg)

`directory.blend`에는 세 위치의 인쇄면과 붉은 압출 테, 천장 고정판, 봉이 개별 메시로 들어 있다. 각 GLB는 144개 삼각형과 인쇄용 무손실 WebP 한 장을 사용한다. 11m 안에서 화면에 들어온 안내도만 받고 지나가면 간략 모델로 전환한다. 게임에서 세 안내도 아래를 왕복해 각각 한 번만 내려받는지 확인한다.

```sh
blender -b --python-exit-code 1 -P assets/models/daiso-aisle-directory/build.py
blender -b assets/models/daiso-aisle-directory/directory.blend --python-exit-code 1 -P assets/models/daiso-aisle-directory/export.py
node assets/models/daiso-aisle-directory/check.mjs
```

첫 명령은 Chromium으로 한글 인쇄면을 그리고 `cwebp`로 원본에 넣을 무손실 이미지를 만든다. Blender에서 편집한 뒤에는 두 번째 명령으로 게임 파일 세 개를 내보낸다.
