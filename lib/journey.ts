import {surahs} from './surahs';
export const totalJourneyDiamonds=surahs.reduce((n,s)=>n+s.count,0);
const firstStageDiamonds=50,followingStageDiamonds=100;
export function journeyProgress(value:number){
 const diamonds=Math.max(0,Math.min(totalJourneyDiamonds,Math.floor(value)||0));
 const stageCount=1+Math.ceil((totalJourneyDiamonds-firstStageDiamonds)/followingStageDiamonds);
 const stage=Math.min(stageCount,diamonds<firstStageDiamonds?1:2+Math.floor((diamonds-firstStageDiamonds)/followingStageDiamonds));
 const stageStart=stage===1?0:firstStageDiamonds+(stage-2)*followingStageDiamonds;
 const stageTarget=Math.min(totalJourneyDiamonds,stage===1?firstStageDiamonds:stageStart+followingStageDiamonds);
 return {stage,stageCount,stageStart,stageTarget,journeyComplete:diamonds>=totalJourneyDiamonds};
}
