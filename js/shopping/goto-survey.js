// Items visible in the operator's store-detail photographs. These are examples
// from an undated photograph, not a claim that the items are in stock today.
// Match by unit, not name alone: separate Gotomall shops can share a name.
const photographed = (unit, store, id, ...pairs) => ({
  units: [unit], stores: [store], place: 'gotomall', floor: 'B1',
  source: 'https://gotomall.kr/stores/' + id,
  sourceNote: '운영사 매장 사진 속 진열 품목 · 촬영일 미상', example: true,
  items: pairs.map(([name, shape]) => ({name, shape})),
});

export const gotoSurveyGoods = [
  photographed('B-001', '오성상사', '3bf6bbb2-8740-4395-8cb9-d78160527d6a',
    ['냄비', 'pot'], ['신발', 'shoe']),
  photographed('B-005', '똥싼바지', '67d6f08f-0275-44b5-9242-53366e7b0e91',
    ['청바지', 'jeans']),
  photographed('B-008', 'TRY(대화사)', 'b56dc0fb-ba44-4078-b3b8-9ba6b24e2509',
    ['브래지어', 'bra'], ['잠옷 상의', 'shirt']),
  photographed('C-001', '댑반포3호점(dab)', 'e1fe4911-feab-4555-abb4-ac33c458e96b',
    ['브래지어', 'bra'], ['잠옷 상의', 'shirt']),
  photographed('C-005', '신데렐라', '38b7c88f-f1bb-4c7d-9a01-cd5edb01a620',
    ['스니커즈', 'shoe'], ['단화', 'loafer']),
  photographed('C-012', '에스.탑', '25f8fb6d-c86b-419c-b57c-92b628f644a4',
    ['가방', 'handbag'], ['스카프', 'scarf']),
  photographed('C-015', 'E&U', 'b4da8c85-0501-4dfe-bd7d-95c9094f031f',
    ['브래지어', 'bra'], ['잠옷 상의', 'shirt']),
  photographed('C-017', '바바', '4d6bf188-5fe2-4b64-b6d3-ba777cddadb2',
    ['양말', 'socks']),
  photographed('C-018', '좋은날', '532fff02-5f2a-43a7-837c-eaa5b774e03c',
    ['니트 상의', 'knitwear']),
  photographed('C-027', '왕도토리', 'cce421d1-f60a-4682-9101-e5a997f3ba22',
    ['모자', 'hat'], ['양말', 'socks']),
  photographed('D-076', '엔젤핑크 (Angel Pink)', 'ce4577ac-22ec-4ea1-967d-ef5172d783bd',
    ['패딩 재킷', 'puffer']),
  photographed('D-077', '사치', '8f8eb690-fd36-44c9-8b6e-99300ea5cc3f',
    ['재킷', 'jacket'], ['모자', 'hat']),
];
