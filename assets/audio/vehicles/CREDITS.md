# 차량 효과음 녹음 출처

6개 파일은 실제 차량·도로 녹음에서 편집했습니다. GTA 또는 다른 상용 게임에서 추출한 파일은 없습니다.
출처 사이트에서 저자가 각 녹음을 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개했습니다.
고품질 공개 미리보기의 일부를 잘라 모노 24 kHz PCM으로 변환하고 대역과 피크를 조정했습니다.
`idle`, `rev`, `road`는 반복 구간이 튀지 않게 양끝을 섞었고, 나머지는 가장자리에 짧은 페이드를 넣었습니다.
같은 원음으로 다시 만들려면 각 미리보기를 번호.mp3로 저장한 뒤 `python3 tools/prepare_vehicle_audio.py <원음 폴더>`를 실행하세요.

| 파일 | 저자 및 원음 | 공개 미리보기 | 용도 |
| --- | --- | --- | --- |
| idle.wav | AndrewAlexander, [car_idle_ext_loop.wav](https://freesound.org/people/AndrewAlexander/sounds/369054/) | [369054](https://cdn.freesound.org/previews/369/369054_1535801-hq.mp3) | Honda CR-V 외부 공회전 |
| rev.wav | Beetlemuse, [Car Go Fast!](https://freesound.org/people/Beetlemuse/sounds/678961/) | [678961](https://cdn.freesound.org/previews/678/678961_10334845-hq.mp3) | 주차장에서 녹음한 실제 엔진 회전음 |
| road.wav | Felix Blume, [Car driving on asphalt road in the desert with closed window, recorded from the inside](https://freesound.org/people/felix.blume/sounds/685074/) | [685074](https://cdn.freesound.org/previews/685/685074_1661766-hq.mp3) | 아스팔트 주행 실내 녹음 |
| impact.wav | PauliusI, [Car Crash_EXT.wav](https://freesound.org/people/PauliusI/sounds/346299/) | [346299](https://cdn.freesound.org/previews/346/346299_3038712-hq.mp3) | Peugeot 406과 Ford Ka가 부딪힌 실제 순간의 외부 녹음 |
| skid.wav | RutgerMuller, [Tires Squeaking.aif](https://freesound.org/people/RutgerMuller/sounds/104026/) | [104026](https://cdn.freesound.org/previews/104/104026_179538-hq.mp3) | 도로에서 녹음한 타이어 마찰음 |
| pass.wav | oikarit, [car20.wav](https://freesound.org/people/oikarit/sounds/663532/) | [663532](https://cdn.freesound.org/previews/663/663532_14546444-hq.mp3) | 차량이 지나가는 엔진 및 타이어 녹음 |

특정 차 모델의 전용 엔진 녹음은 아닙니다. 실제 녹음을 차량 속도·가속·충격에 맞춰 재생하고,
로드되지 않으면 기존 합성음이 그대로 작동합니다.
