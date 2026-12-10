export type TourRect={top:number;left:number;width:number;height:number};
// Prefer the clear space above/below the spotlight, then beside it on wide screens.
export function tourPlacement(view:{width:number;height:number},card:{width:number;height:number},target:TourRect|null){
 const gap=12,edge=12,w=Math.min(card.width,view.width-edge*2),h=Math.min(card.height,view.height-edge*2);
 const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(v,max));
 if(!target)return {left:Math.max(edge,(view.width-w)/2),top:Math.max(edge,view.height-h-edge)};
 const x=clamp(target.left+(target.width-w)/2,edge,view.width-w-edge);
 const candidates=[{left:x,top:target.top+target.height+gap},{left:x,top:target.top-h-gap}];
 if(view.width>=760)candidates.push({left:target.left+target.width+gap,top:clamp(target.top,edge,view.height-h-edge)},{left:target.left-w-gap,top:clamp(target.top,edge,view.height-h-edge)});
 const fits=candidates.find(p=>p.left>=edge&&p.top>=edge&&p.left+w<=view.width-edge&&p.top+h<=view.height-edge);
 if(fits)return fits;
 // A spotlight can cover an entire section; use whichever viewport edge overlaps it least.
 const above=Math.max(0,target.top-edge),below=Math.max(0,view.height-edge-target.top-target.height);
 return {left:x,top:above>below?edge:Math.max(edge,view.height-h-edge)};
}
