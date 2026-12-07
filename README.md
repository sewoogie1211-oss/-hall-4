# 남영동 대공분실 조사실 관람
이 폴더의 index.html과 room.glb, JavaScript, CSS, vendor 폴더를 함께 배포합니다. Three.js와 GLTFLoader를 포함해 외부 CDN 없이 동작합니다. WebGL 지원 브라우저가 필요합니다.

## 관람
첫 화면은 방을 위에서 내려다보는 단면입니다. 마우스나 한 손가락으로 드래그해 회전하고 마우스 휠로 거리를 조절합니다. 번호 또는 관찰 지점 목록을 누르면 1인칭 시점으로 전환됩니다. 일반 지점에서는 드래그와 방향키로 둘러볼 수 있습니다. CCTV와 외시경은 고정 시점입니다. 되돌아가기 또는 Esc로 단면으로 돌아갑니다.

## 기존 웹앱과 연결
파일을 기존 정적 사이트의 exhibit 폴더에 복사하세요. 4관 버튼은 ./exhibit/?hall=4, 5관 버튼은 ./exhibit/?hall=5로 연결합니다. 기존 페이지 안에 삽입하려면 다음처럼 넣습니다.

    <iframe src="./exhibit/?hall=5" title="남영동 대공분실 5관 욕실 관람" style="width:100%;height:80vh;border:0"></iframe>

room.js가 GLTFLoader로 같은 폴더의 room.glb를 불러옵니다. 조명과 단면 벽 표시도 여기서 조정합니다. exhibits.js의 at은 관찰 번호의 위치, eye는 학생 시점, look은 고정 시선 목표입니다. 좌표 단위는 m이며 Y가 위쪽입니다. app.js가 드래그, 전환과 복귀, 미니 지도를 담당합니다.

## 배포
Netlify Drop에 index.html이 바로 들어 있는 이 폴더를 놓습니다. GitHub로 관리할 때에는 이 폴더 내용을 저장소 루트에 올리고 Netlify에서 저장소를 연결합니다. 빌드 명령은 비우고 게시 디렉터리는 루트(.)로 설정합니다. 이미 운영하는 사이트의 exhibit 하위 폴더에 넣었다면 기존 배포 설정을 사용합니다.

## 역사 자료와 표현 범위
민주화운동기념사업회 https://www.kdemo.or.kr/exhibit/history.do 에 기록된 폭 2.5m 조사실 유형을 바탕으로 구성했습니다. 세부 치수·가구 형상·감시 각도는 추정이며 색감·마모·조명은 교육용 연출입니다.
