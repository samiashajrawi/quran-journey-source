export function gameEntryCost(game:{id:string;cost:number},state:{dailyFree?:boolean;sessions?:{game:string;status:string}[]}){
 if(state.sessions?.some(s=>s.game===game.id&&s.status==='active'))return 0;
 if(game.cost===0||(game.id!=='coloring'&&state.dailyFree))return 0;
 return game.cost;
}
