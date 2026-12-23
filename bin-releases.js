// Playback editions from 斌哥恋爱学. Keep original Douyin records and metrics intact.
window.binReleases = new Map([
 ['7533374285735087420','BV1MfhJzYEo7','为什么你对女人好，她却要离开你！','2025-08-01','为什么她却要离开你？'],
 ['7543036670863854907','BV1EWh1zpEmg','《孙子兵法》在工作、感情中的运用！','2025-08-28',null,true],
 ['7529641303950249273','BV1sjgJzzEBq','泰戈尔《飞鸟集》','2025-07-22','泰戈尔《飞鸟集》'],
 ['7546350937822072122','BV1tAabzdESB','挑战花两万，去云南寻找爱情。','2025-09-05','去云南寻找爱情']
].map(([id,bv,title,date,label,preview])=>['https://www.douyin.com/video/'+id,{
 title,date,label,preview,platform:preview?'B站试看':'B站',author:'斌哥恋爱学',url:'https://www.bilibili.com/video/'+bv+'/',cover:'assets/frames/'+bv+'.jpg'
}]));
