# PPT 디자인 오픈소스 모음 (취업 포트폴리오용)

학생 취업 포트폴리오 PPT를 만들 때 쓸 수 있는 오픈소스를 git submodule로 연결해 두었습니다.

## 처음 받을 때

```bash
git clone --recurse-submodules https://github.com/candor-cl/-.git
```

이미 받아 둔 저장소라면:

```bash
git submodule update --init --depth 1
```

## 연결된 오픈소스

| 폴더 | 프로젝트 | 언어 | 포트폴리오에서 쓰는 곳 |
|---|---|---|---|
| `PptxGenJS/` | [gitbrent/PptxGenJS](https://github.com/gitbrent/PptxGenJS) | JavaScript | 학생 정보(이름·자격증·실습 사진)를 넣으면 같은 디자인의 .pptx를 학생 수만큼 자동 생성 |
| `python-pptx/` | [scanny/python-pptx](https://github.com/scanny/python-pptx) | Python | 선생님이 만든 PPT 양식(.pptx)을 불러와 칸만 채워 넣기, 엑셀 명단과 연동 |
| `marp-cli/` | [marp-team/marp-cli](https://github.com/marp-team/marp-cli) | Markdown | 학생이 글(마크다운)로 포트폴리오를 쓰면 PPTX/PDF로 변환 |
| `slidev/` | [slidevjs/slidev](https://github.com/slidevjs/slidev) | Markdown + Vue | 웹 발표형 포트폴리오, PDF/PPTX 내보내기, 애니메이션이 필요한 발표 |
| `Office-PowerPoint-MCP-Server/` | [GongRzhe/Office-PowerPoint-MCP-Server](https://github.com/GongRzhe/Office-PowerPoint-MCP-Server) | Python (MCP) | Claude가 직접 PPT를 만들고 고치도록 연결하는 MCP 서버 |

## 어떤 걸 고르면 되나

- **반 전체 포트폴리오를 같은 양식으로 일괄 제작** → PptxGenJS 또는 python-pptx
- **이미 쓰는 학과 PPT 양식이 있음** → python-pptx (양식 파일을 그대로 활용)
- **학생이 직접 내용을 작성** → Marp (마크다운만 알면 됨)
- **면접·발표용으로 화면 전환 효과가 필요** → Slidev
- **Claude에게 "이 학생 포트폴리오 만들어줘"라고 시키기** → Office-PowerPoint-MCP-Server

## 외식조리과 포트폴리오 구성 예시

1. 표지 – 이름, 학과, 사진, 학과 로고(`../source/logo.png`)
2. 자기소개 – 희망 직무, 강점 3가지
3. 자격증 – 한식·양식·제과·제빵 조리기능사 등
4. 실습 작품 – 요리 사진 + 메뉴명, 재료, 조리 포인트
5. 대회·현장실습 경력
6. 마무리 – 연락처, 각오 한 줄

## 버전 고정

submodule은 연결 시점의 커밋에 고정되어 있습니다. 최신 버전으로 올리려면:

```bash
git submodule update --remote --depth 1
```

## 디자인 자동 점검 (`tools/ppt_design_audit.py`)

`python-pptx` 서브모듈로 완성된 PPT를 점검합니다. 글자 넘침, 11pt 미만 글씨, 색 대비(WCAG 4.5:1, 큰 글씨 3:1), 화면 밖 요소, 사진 해상도(150dpi), 글꼴 통일을 확인합니다.

```bash
python3 tools/ppt_design_audit.py 학생포트폴리오.pptx
```

글자 폭 측정에 나눔바른고딕(`fonts-nanum`)을 사용하므로 맑은 고딕과 줄바꿈이 조금 다를 수 있습니다.
