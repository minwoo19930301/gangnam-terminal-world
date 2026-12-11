# 반포 고급차 두 종류

- `executive` — 약 5.28 m 차체, 3.18 m 휠베이스의 롱보닛 플래그십 세단. 흰색·검정·은색 등 기존 서울 도색 팔레트를 사용하며, 전면에 교차 격자와 얇은 이중 주간주행등, 14스포크 휠을 둔다.
- `grandSuv` — 약 4.94 m 차체, 2.955 m 휠베이스의 대형 SUV. 더 높은 숄더, 짧은 앞 오버행, 넓은 수평 그릴과 10스포크 휠로 세단과 구분된다.
- 실차 비교치는 [제네시스 G90 제원](https://www.genesis.com/kr/ko/models/g90)과 [GV80 차량 제원](https://ownersmanual.genesis.com/full_webhelp/JX/2025/ko_KR/idc9efbe01e13.html). 로고·텍스처·제조사 모델을 사용하지 않은 창작 차종이며 복제 모델이 아니다.
- 주행 승용차의 목표 확률은 세단 6%, 대형 SUV 5%. 미도 306·307동 지상 코트의 새 주차 차량 중 세단 17%, 대형 SUV 15%. 실제 비율 조사치가 아니라 연출값이다. 파미에 주차장 2층 북쪽의 깊이 6.8 m 칸 두 곳에서도 두 차를 볼 수 있다. 기존 택시·버스·차량 수·플레이어 시작 차량은 바꾸지 않는다.

## Blender와 브라우저 연결

`assets/models/fleet/banpo-luxury-workshop.blend`에 두 차의 편집 가능한 전체 조립 형상과 별도 소재, 그리고 숨겨진 Authoring masters 컬렉션(LODs의 그릴 메시와 숄더·보닛 제어 곡선)이 있다. 실제 게임 차체는 기존 엔진 로프트가 조립한다. Blender에서 생성한 곡선이 세로 구간별 폭·숄더·보닛 높이를 바꾸고, 그릴 메시도 기존 범퍼 곡면/trim 배치에 투영되므로 그릴 부품 전용 draw call, GLB 파일 다운로드 또는 별도 로더는 없다. 새 차종 두 종류의 인스턴스 배치는 추가된다. 게임의 미러·측면 유리·실내·회전 휠·램프·한글 번호판 및 LOD는 기존 시스템을 재사용한다. 일반 차종 로프트의 MIT 출처는 `LICENSES/GTA-Times-Square-MIT.txt` 참고.

1. `tools/model_luxury_coachwork.py`의 Bezier 제어점과 그릴 패널을 수정한다.
2. `node tools/build_luxury_workshop.mjs [선택: /path/preview.png]` (Blender 4.3에서 검증)으로 게임용 메시와 작업 원본을 다시 만든다.
3. `node tests/car-bodies.mjs`, `node tests/fleet-regressions.mjs`, `node tests/luxury-traffic-browser.mjs`로 치수·배치·인스턴싱을 점검한다. 시스템 Chromium을 쓰려면 마지막 명령 앞에 `CHROMIUM_EXECUTABLE`을 설정할 수 있다.
