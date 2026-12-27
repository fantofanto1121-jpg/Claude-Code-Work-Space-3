import {think} from './reversi.js';onmessage=e=>{let r;try{r=think(e.data)}catch(x){r={error:String(x)}}postMessage({id:e.data.id,...r})};
