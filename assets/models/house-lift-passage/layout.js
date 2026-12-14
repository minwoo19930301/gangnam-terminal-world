// Existing customer passage in the House ground plan. s runs along the passage,
// t across it. The lift's L stop is the hotel lobby floor (store 2F, y 7), so the
// passage is level. east is the former slot's east line (the lift lobby keeps it);
// wide is the hall's east wall, just inside the hotel timber at JW u 27.30.
export const liftPassage={
  low:-38.25, high:-14, west:9.40, east:11.40, wide:14.40, join:-30.18, lobbyY:7, roofY:10.97,
};

export function walnutWalls(){
  const {low,high,west,east,wide,lobbyY,roofY}=liftPassage;
  const walls=[[low,west,high,west,lobbyY,roofY],[-40.35,wide,high,wide,lobbyY,roofY],[high,east,high,wide,lobbyY,roofY]];
  for(const [a,b,c,d] of [[high,west,-11.9,west],[-11.9,west,-11.9,11.42],
    [-11.9,11.42,-12.31,11.42],[high,east,-13.69,east]]){
    walls.push([a,b,c,d,lobbyY,roofY]);
  }
  for(const [a,b,c,d] of [[-40.35,8.57,-40.35,wide],[low,8.57,low,west]]){
    walls.push([a,b,c,d,lobbyY,roofY]);
  }
  return walls;
}
