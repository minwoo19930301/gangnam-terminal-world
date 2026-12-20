// Only ready-to-eat products restore health. Several non-food products share
// the same preview model (e.g. crockery/fruit bowls and pet snack packets).
const foods = new Map();
function register(points, verb, shapes) {
  const serving = { points, verb };
  for (const shape of shapes.split(' ')) foods.set(shape, serving);
}
register(10, '마시기', 'coffee americano icedcoffee icedlatte tea bubbletea juice springwater');
register(15, '먹기', 'candy chocolate chocolollipop lollipop icecream milksoftserve gelatocup bingsu matchabingsu nbcookies nbchipcan nbyamcan nbmilkwrap fruit cake figcake applebun pastry pretzel breadloaf waffle crepe churro donut custarddonut strawberrydonut soborobun saltbread bagel piggybun ricecakebox gummybag potatochips chipcookies');
register(25, '먹기', 'beefroll corndog dumplings gimbap onigiri tteokbokki taco tempura sandwich bagelsandwich salad sushi scallopnigiri tunanigiri yakitori pizza naan nbricetray');
register(40, '먹기', 'rice eelrice soup seaweedsoup hotpot noodles bibimnoodles soba pasta burger nbburgermeal friedrice bibimbap curry cutlet steak ribs friedchicken glazedchicken risotto salmonrice salmonpoke tunapoke shrimprice');

const packaged = new Set(['포장 떡', '앙몰랑 앙버터 인절미', '프레스버터샌드 밤 슬리브', '슬라이스 포크 육포']);
export function foodInfo(item) {
  if (!item) return null;
  if (item.shape === 'bowl' && item.name === '아사이볼') return foods.get('salad');
  if (item.shape === 'packets' && item.name === '어묵면') return foods.get('noodles');
  if (item.shape === 'packets' && packaged.has(item.name)) return foods.get('pastry');
  return foods.get(item.shape) ?? null;
}

export function foodAction(item, health, button, hint, purchase = false) {
  const food = foodInfo(item);
  button.hidden = hint.hidden = !food;
  if (!food) return;
  const {value, max} = health;
  const gain = Math.min(max - value, food.points);
  button.textContent = (purchase ? '구매 후 ' : '') + food.verb;
  button.disabled = value <= 0 || !gain;
  hint.textContent = gain
    ? '체력 ' + value + ' → ' + (value + gain) + ' / ' + max + '  (+' + gain + ')'
    : '체력 최대 · ' + max + ' / ' + max + '  ·  회복량 +' + food.points;
}

export function mealMessage(item, result, health) {
  return item.name + ' · 체력 +' + result.healed + '  (' + health.value + ' / ' + health.max + ')';
}
