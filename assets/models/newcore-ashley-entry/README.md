# 뉴코아 강남점 1관 5층 애슐리퀸즈 입구

뉴코아 강남점 1관 5층은 전문식당가·문화센터·VIP라운지이며, 애슐리퀸즈가 이 층에 있다. 2관 5층은 남성·골프다. [이랜드 1관 층별안내](https://www.elandretail.com/store02.do?branchID=00110001&lang=000600KO) · [1관 5층 매장 목록](https://www.elandretail.com/m/store/store_04.do?bdID=0003001B&branchID=00110001&displaySeq=5&floorID=0002005F&lang=000600KO) · [2관 층별안내](https://www.elandretail.com/store02.do?BDID=0003002B&branchID=00110001&lang=000600KO)

2026년 11월 22일 게시된 강남점 방문기의 첫 두 사진에서 짙은 청록색 몰딩, 겹친 수평 코니스와 밝은 테두리 안에 전구가 박힌 두 줄 영문 간판을 확인했다. 첫 사진에는 무늬 타일 문턱, 오른쪽 안내대와 작은 태블릿, 안쪽의 둥근 조명 세 개가 함께 보인다. 기둥 간격과 글꼴, 전구 수와 타일 무늬는 기존 게임 매장 폭과 사진 비례에 맞췄다. [방문자가 촬영한 입구와 간판](https://johnkth.tistory.com/14471)

왼쪽은 변경 전, 오른쪽은 변경 후다. 위는 공용 통로 정면의 낮, 아래는 비스듬히 본 밤이다. 게임 지도에서 ‘애슐리퀸즈’나 ‘Ashley Queens’를 검색하면 기존 영업점 핀이 이 입구로 연결된다. [게임에서 입구 보기](https://minwoo19930301.github.io/gangnam-terminal-world/?q=low#/newcore/5F?p=268.94969,18.6,-364.1963,-67.50934,8) · [정상 게임 전후 비교](comparison.jpg)

[편집용 Blender 원본](entrance.blend)에서 코니스, 기단, 글자 가장자리와 전구, 타일·조명을 따로 편집할 수 있다. 기존 코니스와 간판 버전은 45,272바이트·5,524삼각형이었다. 대기 등록 전실을 반영한 현재 상세 파일과 검증 수치는 아래에 있다. 느린 첫 화면과 원거리에는 74개 삼각형의 간략한 입면과 두 줄 영문 간판을 쓴다. 뷔페와 디저트는 기존 매장에 연결된다.

```sh
blender -b assets/models/newcore-ashley-entry/entrance.blend --python-exit-code 1 -P assets/models/newcore-ashley-entry/export.py
```

## 5층 대기 등록 전실

강남점 방문기의 정면 사진과 웨이팅 안내판·태블릿 근접 사진을 참고했다. 현관의 어두운 테두리 안에 꽃·별·격자 무늬가 섞인 석재 타일을 깔고, 목재 패널을 두른 측벽과 접수 단말기 두 대, 천장형 냉난방기와 매입등을 배치했다. 안내판과 번호 입력 화면은 직접 그렸으며 사용자의 연락처를 입력받지 않는다. 몰딩 규격, 타일 무늬의 순서와 줄눈, 액자 속지, 목재 색과 가구 아래 그림자 농도는 사진 비례와 게임 통로에 맞췄다. 우측 벽은 접수대 뒤에서 끝나 뷔페로 돌아 들어갈 수 있다. [방문자가 촬영한 강남점 입구·단말기](https://johnkth.tistory.com/14471) · [정면과 근접 게임 화면, 왼쪽 변경 전·오른쪽 변경 후](lobby-comparison.jpg)

[게임에서 대기 등록대 앞에 서기](https://minwoo19930301.github.io/gangnam-terminal-world/#/newcore/5F?p=270.890,18.6,-365.130,-58.57,-14)에서 타일과 안내대를 볼 수 있다. `NC_AshleyQueensEntrance` 컬렉션에는 타일마다 편집 가능한 UV와 이미지가 들어 있다. 재질 이미지는 Blender와 웹 GLB에 내장된다. 재생성할 때는 저장소 루트에서 아래 순서로 실행한다.

```sh
uv run --with pillow --with numpy assets/models/newcore-ashley-entry/lobby_atlas.py
blender -b --python-exit-code 1 -P assets/models/newcore-ashley-entry/build.py
blender -b assets/models/newcore-ashley-entry/entrance.blend --python-exit-code 1 -P assets/models/newcore-ashley-entry/export.py
node assets/models/newcore-dessert/check.mjs
```

새 입구는 227,508바이트·9,211삼각형의 한 메시다. 1180×780 낮 시점에서 등을 돌렸을 때 입구 파일 요청은 0건, 정면 접근 시 1건이었다. 같은 정면 시점의 90프레임에서 전체 장면 중앙 드로콜은 150→151회, 95백분위 간격은 16.7→16.7ms였다. 다른 작업의 시스템 부하는 통제하지 않았다. 기존 디저트 보행 검사의 직선 시점은 변경 전후 모두 같은 기둥 앞 `(273.183,18.6,-362.886)`에서 멈췄다. 검사의 출발점을 현관 중앙에 두고 우측 접수대 뒤로 돌아 뷔페에 진입하도록 수정했다. 실제 플레이어가 11.83m를 걸었고 디저트 가시성·다운로드·높이 검사를 모두 통과했다.
