import {finishOf} from './finishes.js';
import {hatShape} from './hat-shape.js';

// Keep the original jacket, makeup and necklace keys for existing purchases.
const slots = {
  jacket: ['상의', 'jacket','shirt','knitwear','stripedshirt','sweatshirt','cardigan','puffer',
    'vest','coat','hoodie','dress','blouse','hanbok','pajamas','sleeveless'],
  bottom: ['하의', 'jeans','trousers','bermudas','skirt'],
  shoes: ['신발', 'shoe','ankleboot','clog','loafer'],
  necklace: ['목걸이', 'ballpendant','jewelry'],
  earrings: ['귀걸이', 'earrings','piercingstuds'],
  bracelet: ['팔찌', 'bracelet','tennisbracelet'],
  ring: ['반지', 'ring','crownring','fishring','fivestonering','gemring'],
  watch: ['시계', 'watch','runningwatch'],
  glasses: ['안경', 'eyeglasses'],
  hat: ['모자', 'hat'],
  hairclip: ['머리핀', 'hairclip'],
  scarf: ['스카프', 'scarf'],
  makeup: ['립', 'lipstick'],
  complexion: ['베이스', 'compact','skincare','birchsunscreen'],
};
export const slotLabels = Object.fromEntries(Object.entries(slots).map(([slot,[label]]) => [slot,label]));
const shapeSlot = new Map(Object.entries(slots).flatMap(([slot,[, ...shapes]]) => shapes.map(s => [s,slot])));
export const slotOf = item => shapeSlot.get(item?.shape) ?? null;
export const fullLength = shape => shape === 'dress' || shape === 'hanbok';
// Short sleeves use the full, skinned arm of the light base. Reserve
// the outerwear mesh for garments which actually cover the forearm.
export const shortSleeves = shape => ['shirt','dress','pajamas'].includes(shape);
export const usesJacket = look => !!look.jacket && !shortSleeves(look.jacketShape)
  && !['sleeveless','vest'].includes(look.jacketShape);
export const itemKey = line => JSON.stringify([line.merchant, line.place, line.floor, line.unit, line.name]);

export function wearLabel(item, equipped = false) {
  const slot = slotOf(item);
  if (!slot) return '';
  if (slot === 'makeup' || slot === 'complexion') return equipped ? '화장 지우기' : '화장하기';
  if (equipped) return '착용 해제';
  if (slot === 'shoes') return '신발 신기';
  return slotLabels[slot] + (slot === 'jacket' || slot === 'bottom' ? ' 입기' : ' 착용');
}

// The pyjama set includes trousers, but unlike a dress has no skirt layer.
export const fullOutfit = shape => fullLength(shape) || shape === 'pajamas';

// A one-piece and separate bottoms share the same silhouette. Use the
// same rule for a temporary try-on and the transaction which saves it.
export function outfitWith(bag, item) {
  const slot = slotOf(item);
  if (!slot) return bag.equipped;
  const outfit = {...bag.equipped, [slot]:itemKey(item)};
  if (fullOutfit(item.shape)) delete outfit.bottom;
  if (slot === 'bottom' && outfit.jacket) {
    const current = bag.items.find(line => itemKey(line) === outfit.jacket);
    if (fullOutfit(current?.shape)) delete outfit.jacket;
  }
  return outfit;
}

export function appearance(bag, preview) {
  const out = { female:!!bag.female };
  const outfit = outfitWith(bag,preview);
  const equipped = new Map(bag.items.map(line => [itemKey(line),line]));
  for (const slot of Object.keys(slots)) {
    const item = slotOf(preview) === slot ? preview : equipped.get(outfit[slot]);
    out[slot] = !!item;
    out[slot+'Shape'] = item?.shape;
    if (slot === 'glasses' && item && /선글라스|웨이페어러|sunglass/i.test(item.name+' '+item.merchant)) out.glassesShape = 'sunglasses';
    if (slot === 'hat' && item) out.hatShape = hatShape(item.name);
    const finish = item && finishOf(item);
    out[slot+'Color'] = slot === 'complexion' && item
      ? ({compact:0xe29787, skincare:0xd58b78, birchsunscreen:0xd18476})[item.shape]
      : finish?.color;
    if (finish?.trim !== undefined) out[slot+'Trim'] = finish.trim;
  }
  if (out.jacketShape === 'pajamas' && !out.bottom) {
    out.bottomShape = 'trousers';
    out.bottomColor = out.jacketColor;
    out.bottomTrim = out.jacketTrim;
  }
  return out;
}
