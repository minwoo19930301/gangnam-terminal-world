// Repair purchases made before these stock entries had specific cuts.
// All pairs keep the same equipment slot and stable merchant/item key.
const cuts = new Map([
  ['인코텍스 슬림핏 트리코치노 팬츠', ['jeans','trousers']],
  ['페플럼 니트 카디건', ['knitwear','cardigan']],
  ['캐시미어 투웨이 홀가먼트 니트 가디건', ['knitwear','cardigan']],
  ['베이비 가디건', ['knitwear','cardigan']],
  ['밍크 베스트', ['jacket','vest']],
  ['패턴 바람막이 조끼 7LEJP307', ['jacket','vest']],
  ['울 핸드메이드 퀼팅 코트', ['jacket','coat']],
  ['이상봉 에디션 밍크 하프코트', ['jacket','coat']],
  ['헤일로 퍼포먼스 후디 2.0', ['jacket','hoodie']],
  ['키즈 하이로프트 다운 스웨터 후디', ['jacket','puffer']],
]);

export function restoreCut(line) {
  const cut = cuts.get(line.name);
  if (cut && (!line.shape || line.shape === cut[0])) line.shape = cut[1];
}
