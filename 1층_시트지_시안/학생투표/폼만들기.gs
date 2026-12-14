/**
 * 외식조리과 1층 복도 시트지 투표 — 구글 폼 자동 생성
 *
 * 사용법
 *   1) 위쪽 함수 선택 칸에서 "만들기" 선택 → ▶ 실행
 *   2) 권한 요청 → 계정 선택 → "고급" → "(안전하지 않음)으로 이동" → 허용
 *      (내가 만든 스크립트라 구글 인증 안 받은 상태일 뿐, 쌤 드라이브 안에서만 동작)
 *   3) 아래 "실행 로그"에 폼 링크 / 결과 시트 링크가 찍힘
 *   → 폼과 결과 시트는 드라이브 "1층 시트지 학생투표" 폴더에 들어감
 *
 * 한 번만 실행하면 됨. 두 번 실행하면 폼이 하나 더 생김.
 */

const FOLDER_ID = '1M_OSAosh1F6ktZNMnM5jY0YU_lhgQ1t0';

// 후보1~5 이미지 (드라이브 파일 ID)
const IMAGES = [
  '1K1FLtPDEV20uC4AWW3ZX7SsL80APcmUZ',
  '1Ptpirazv93bAIuxMicv4Z1fiYDAiDahz',
  '14xxHmgjcl10mElnAjv1VMCQ7cBnkmXcC',
  '1PBBxYJSry2Cnk1q_ShvSiw5kvXCHqNtA',
  '1h4OkxUuVBacLPo5F1CcUsWJOaTb7ncLq',
];
const OVERVIEW = '1JmO04jf73nVHa4J1B0uterXy_TnNm5cP';

// 후보 정체 (학생에겐 안 보임. 결과 시트의 "후보키" 탭에만 기록)
const KEY = [
  '2안-B 스티커 콜라주',
  '1안 도트빛 (초기안: 학교에서 배우고 현장에서 빛나다)',
  '2안-A+C 오더티켓 + 포토존',
  '2안-C 포토존',
  '2안-A 오더티켓',
];

// true로 바꾸면 구글 로그인한 사람만, 1인 1표 (학생 폰에 구글 로그인 안 돼 있으면 못 들어옴)
const ONE_PER_PERSON = false;

const NONE = '마음에 들지 않아 고를 수 없음';
const LIKE = ['찍을 것 같아요', '괜찮지만 찍진 않을 것 같아요', NONE];
const GROUPS = ['외식조리과 1학년', '외식조리과 2학년', '외식조리과 3학년', '다른 학과 학생', '선생님'];

function 만들기() {
  const folder = DriveApp.getFolderById(FOLDER_ID);

  const form = FormApp.create('외식조리과 1층 복도 시트지 투표');
  form
    .setDescription(
      '양식조리실습실 앞 복도 벽에 붙을 디자인 후보 5개예요.\n' +
      '"지나가다 여기서 사진 찍고 싶다" 싶은지 솔직하게 골라 주세요.\n' +
      '다 별로면 "' + NONE + '"을 골라도 괜찮아요. 익명이고 1분이면 끝나요!'
    )
    .setProgressBar(true)
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setLimitOneResponsePerUser(ONE_PER_PERSON)
    .setConfirmationMessage('참여해 주셔서 고마워요! 결과를 보고 실제로 붙일 디자인을 정할게요.');

  form.addMultipleChoiceItem()
    .setTitle('어느 쪽이세요?')
    .setChoiceValues(GROUPS)
    .setRequired(true);

  // 후보별 한 페이지씩
  IMAGES.forEach(function (id, i) {
    const n = i + 1;
    form.addPageBreakItem()
      .setTitle('후보 ' + n + ' / 5')
      .setHelpText('위: 실제 복도에 합성한 모습   아래: 펼친 그림');
    form.addImageItem()
      .setTitle('후보 ' + n)
      .setImage(DriveApp.getFileById(id).getBlob())
      .setAlignment(FormApp.Alignment.CENTER);
    form.addMultipleChoiceItem()
      .setTitle('후보 ' + n + ' — 이 벽 앞에서 사진 찍을 것 같나요?')
      .setChoiceValues(LIKE)
      .setRequired(true);
  });

  // 최종 1픽
  form.addPageBreakItem().setTitle('마지막 질문');
  form.addImageItem()
    .setTitle('후보 한눈에 보기')
    .setImage(DriveApp.getFileById(OVERVIEW).getBlob())
    .setAlignment(FormApp.Alignment.CENTER);
  const finalChoices = IMAGES.map(function (_, i) { return '후보 ' + (i + 1); }).concat([NONE]);
  form.addMultipleChoiceItem()
    .setTitle('딱 하나만 붙인다면 어떤 게 좋을까요?')
    .setChoiceValues(finalChoices)
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('이런 벽이면 사진 찍고 싶어요 (선택)')
    .setHelpText('좋아하는 가게, 팝업, 카페, 인스타 계정, 아이디어 무엇이든 적어 주세요');

  // 결과 시트
  const ss = SpreadsheetApp.create('외식조리과 1층 시트지 투표 결과');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  DriveApp.getFileById(form.getId()).moveTo(folder);
  DriveApp.getFileById(ss.getId()).moveTo(folder);

  SpreadsheetApp.flush();
  Utilities.sleep(3000);
  const book = SpreadsheetApp.openById(ss.getId());
  const rs = book.getSheets().filter(function (s) { return s.getFormUrl(); })[0] || book.getSheets()[0];
  const R = "'" + rs.getName() + "'!";
  // 응답 시트 열: A 타임스탬프 | B 어느 쪽이세요? | C~G 후보1~5 | H 최종 1픽 | I 자유의견
  const col = function (k) { return R + k + ':' + k; };
  const CAND = ['C', 'D', 'E', 'F', 'G'];

  // 집계 탭
  const sum = book.insertSheet('집계', 0);
  const rows = [['후보', LIKE[0], LIKE[1], NONE, '최종 1픽']];
  CAND.forEach(function (c, i) {
    const name = '후보 ' + (i + 1);
    rows.push([
      name,
      '=COUNTIF(' + col(c) + ',"' + LIKE[0] + '")',
      '=COUNTIF(' + col(c) + ',"' + LIKE[1] + '")',
      '=COUNTIF(' + col(c) + ',"' + NONE + '")',
      '=COUNTIF(' + col('H') + ',"' + name + '")',
    ]);
  });
  rows.push([NONE + ' (최종)', '', '', '', '=COUNTIF(' + col('H') + ',"' + NONE + '")']);
  rows.push(['총 응답 수', '', '', '', '=COUNTA(' + col('A') + ')-1']);
  sum.getRange(1, 1, rows.length, 5).setValues(rows);
  sum.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#f4efe6');

  // 그룹별 최종 1픽
  const top = rows.length + 2;
  const g = [['최종 1픽 (그룹별)'].concat(GROUPS)];
  finalChoices.forEach(function (name) {
    g.push([name].concat(GROUPS.map(function (grp) {
      return '=COUNTIFS(' + col('H') + ',"' + name + '",' + col('B') + ',"' + grp + '")';
    })));
  });
  sum.getRange(top, 1, g.length, g[0].length).setValues(g);
  sum.getRange(top, 1, 1, g[0].length).setFontWeight('bold').setBackground('#f4efe6');
  sum.autoResizeColumns(1, g[0].length);

  // 후보키 탭 (학생들한테 시트 공유하지 말 것)
  const key = book.insertSheet('후보키');
  key.getRange(1, 1, 1, 2).setValues([['후보', '정체']]).setFontWeight('bold');
  key.getRange(2, 1, KEY.length, 2).setValues(KEY.map(function (k, i) { return ['후보 ' + (i + 1), k]; }));
  key.autoResizeColumns(1, 2);

  // 기본 빈 시트 정리
  book.getSheets().forEach(function (s) {
    if (s.getName() !== rs.getName() && s.getName() !== '집계' && s.getName() !== '후보키' && s.getLastRow() === 0) {
      book.deleteSheet(s);
    }
  });

  Logger.log('✅ 학생용 투표 링크: ' + form.getPublishedUrl());
  Logger.log('✏️ 폼 수정 링크: ' + form.getEditUrl());
  Logger.log('▶ 결과 시트: ' + book.getUrl());
}
