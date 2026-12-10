# 안내장 v2 원본 (수정용)

`v2.html` 한 파일에서 두 버전을 만듭니다. 수정은 이 파일의 문구·CSS만 고치면 됩니다.

## 다시 만드는 법

```bash
apt-get install -y fonts-noto-cjk      # 한글 글꼴 (없으면 글자 폭이 달라져 한 장에 안 들어갑니다)
npm i playwright                       # 이미 있으면 생략
cd handout/v2-source && node render2.js
```

- `body class="a"` : 대학정보 없음, 단면 (1쪽)
- `body class="b"` : 대학정보 포함, 양면 (앞면 + 뒷면 2쪽)
- 실행하면 PDF 두 개가 같은 폴더에 만들어집니다. 터미널에 나오는 `scrollH`와 `clientH`가 같아야 한 장에 맞게 들어간 것입니다.

## 인쇄

- B는 **양면 인쇄, 긴 변 넘김(long edge)** 으로 설정하세요.
- 흰 여백을 둔 설계라서 일반 사무용 프린터에서 잘리지 않습니다.
