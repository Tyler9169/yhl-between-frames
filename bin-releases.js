// Playback editions from 斌哥恋爱学. Keep original Douyin records and metrics intact.
window.binReleases = new Map([
 ['7543036670863854907','BV1EWh1zpEmg','《孙子兵法》在工作、感情中的运用！','2025-08-28'],
 ['7529641303950249273','BV1sjgJzzEBq','泰戈尔《飞鸟集》','2025-07-22'],
 ['7546350937822072122','BV1tAabzdESB','挑战花两万，去云南寻找爱情。','2025-09-05']
].map(([id,bv,title,date])=>['https://www.douyin.com/video/'+id,{
 title,date,platform:'B站',author:'斌哥恋爱学',url:'https://www.bilibili.com/video/'+bv+'/',cover:'assets/frames/'+bv+'.jpg'
}]));
