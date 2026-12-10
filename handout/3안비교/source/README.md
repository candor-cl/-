# 3안 원본

- `d1.html` 안1 포스터 / `d2.html` 안2 메뉴판 / `d3.html` 안3 3년의 길
- 다시 만들기: `apt-get install -y fonts-noto-cjk fonts-nanum` 후, 이 폴더에서 `node render3.js d1 d2 d3`
  (`playwright` 필요). 글꼴이 없으면 글자 폭이 달라져 한 장에 안 들어갑니다.
- 터미널에 나오는 `scrollH`와 `clientH`가 같아야 한 장에 맞은 것입니다.
