function gbyPixel(n){return Math.round(Number(n)*2)/2}
// Shared by WKWebView and Sketch. Height is measured between the ellipse centers.
function barDefaults(){
 return {labels:['新闻网站','社交媒体','报刊通讯社','电视台及其它','APP'],values:[180,95,40,25,15],
 width:842,height:418,ratio:65,depth:34,primary:'#CF141D',secondary:'#B09F8D',mode:'pair',bottomMode:'label',grid:true,axis:true,steps:4,max:200,auto:true,showValues:true,showLabels:true,reflect:false,glass:true,followText:false}
}
function checkBar(raw){
 function check(b,msg){if(!b)throw Error(msg)}
 function range(v,a,b,msg){
  check(v!==null&&String(v).trim()!==''&&isFinite(Number(v))&&Number(v)>=a&&Number(v)<=b,msg);
  return Number(v)
 }
 check(raw&&Array.isArray(raw.values)&&raw.values.length>0&&raw.values.length<=60,'请输入 1 至 60 行数据');
 var d={},data=raw.values.map(function(v){return range(v,0,1e9,'数值应为 0 至 10 亿之间的数字')});
 check(!data.some(function(v){return v>0&&v<.000001}),'非零数值最小为 0.000001');
 d.values=data;
 if(raw.colors!=null)check(Array.isArray(raw.colors)&&raw.colors.length===data.length,'请检查单柱配色');
 d.colors=data.map(function(v,i){
  var custom=raw.colors?raw.colors[i]:'';
  check(custom===''||typeof custom==='string'&&/^#[a-f0-9]{6}$/i.test(custom),'请检查第 '+(i+1)+' 项的颜色');
  return custom.toUpperCase()
 });
 check(Array.isArray(raw.labels)&&raw.labels.length===data.length,'类别和数值的数量要一致');
 d.labels=raw.labels.map(function(s){
  check(typeof s==='string'&&s.trim().length&&s.length<=60&&!/[\r\n\t]/.test(s),'每个类别请填写 1 至 60 个字');
  return s.trim()
 });
 d.width=range(raw.width,120,4096,'宽度范围为 120–4096 px');
 d.height=range(raw.height,60,3072,'高度范围为 60–3072 px');
 d.width=gbyPixel(d.width);d.height=gbyPixel(d.height);
 d.ratio=range(raw.ratio,25,90,'柱宽占比范围为 25–90%');
 d.depth=range(raw.depth,8,48,'顶面厚度范围为 8–48%');
 check(['pair','one','last','first'].indexOf(raw.mode)>=0,'请重新选择配色方式');d.mode=raw.mode;
 ['primary','secondary'].forEach(function(k){check(/^#[a-f0-9]{6}$/i.test(raw[k]),'颜色请用六位 HEX 色值');d[k]=String(raw[k]).toUpperCase()});
 ['axis','grid','auto','showLabels','showValues','reflect','glass','followText'].forEach(function(k){d[k]=!!raw[k]});
 check(['label','index','value'].indexOf(raw.bottomMode)>=0,'请选择底部标签');d.bottomMode=raw.bottomMode;d.axisLabelVersion=1;d.liveType=1;
 d.steps=range(raw.steps,2,10,'分段数范围为 2–10');check(d.steps===Math.floor(d.steps),'分段数请填整数');
 var largest=Math.max.apply(null,data);
 if(d.auto){
  if(largest===0)d.max=100;
  else{
   var rough=largest*1.045/d.steps;
   var unit=Math.pow(10,Math.floor(Math.log(rough)/Math.LN10));
   var mult=[1,1.2,1.5,2,2.5,3,3.5,4,4.5,5,6,7,8,9,10];
   for(var z=0;z<mult.length;z++)if(mult[z]*unit>=rough){
    d.max=Number((mult[z]*unit*d.steps).toPrecision(12));break
   }
  }
 }else{
  d.max=range(raw.max,1e-9,2e9,'上限必须是大于 0 的数');
  check(d.max>=largest,'上限不能低于最大值 '+largest)
 }
 return d
}
function barColor(d,i){
 if(d.colors&&d.colors[i])return d.colors[i];
 return (d.mode==='pair'&&i%2===1||d.mode==='last'&&i===d.values.length-1||d.mode==='first'&&i!==0)?d.secondary:d.primary
}
function barScene(input){
 var d=checkBar(input),w=d.width,h=d.height,n=d.values.length,items=[];
 var u=Math.min(w/900,h/600),ticks=[],tickLen=0;
 for(var j=0;j<=d.steps;j++){
  var val=Number((d.max*j/d.steps).toPrecision(6));
  var tag=val>=1e6||val>0&&val<.001?val.toExponential(3).replace(/\.?0+e/,'e').replace('e+','e'):String(val);
  ticks.push(tag);tickLen=Math.max(tickLen,tag.length)
 }
 var left=(d.axis?Math.max(72,39+tickLen*11):34)*u,right=w-32*u,step=(right-left)/n;
 var xNames=d.values.map(function(v,i){return d.bottomMode==='label'?d.labels[i]:d.bottomMode==='value'?String(v):String(i+1)});
 var diameter=Math.min(step*d.ratio/100,h*.395),rx=diameter/2,ry=rx*d.depth/100;
 var font=Math.min(32*u,step*.31),labelSize=Math.min((d.bottomMode==='label'?27:18)*u,step*.28);
 function lengthOf(s){
  var l=0;
  for(var i=0;i<s.length;i++)l+=s.charCodeAt(i)>255?1.03:(/[A-Z]/.test(s.charAt(i)) ? .75 : .615);
  return Math.max(l,1)
 }
 function fit(text,base){return Math.min(base,step*.91/lengthOf(text))}
 var numSize=font,catSize=labelSize;
 d.values.forEach(function(v,i){
  numSize=Math.min(numSize,fit(String(v),font));
  if(d.bottomMode==='label'){
   // Give a longer name space belonging to a shorter neighbour without shifting the centers.
   var units=lengthOf(xNames[i]),gap=Math.min(5*u,step*.06);
   if(i>0)catSize=Math.min(catSize,2*(step-gap)/(lengthOf(xNames[i-1])+units));
   if(i===0)catSize=Math.min(catSize,(2*(left-8*u)+step)/units);
   if(i===n-1)catSize=Math.min(catSize,(2*(w-right-8*u)+step)/units)
  }else catSize=Math.min(catSize,fit(xNames[i],labelSize))
 });
 var shift=Math.max(numSize*.67,ry*1.08);
 var top=34*u+Math.max(ry,d.showValues?shift+numSize*.58:0);
 var bottom=h-ry-(d.showLabels?61: (d.reflect?48:28))*u;
 var reflection=d.showLabels?34*u:44*u;
 var k=.5522847498307936;
 function coord(x,y){return (Math.round(x*10000)/10000)+','+(Math.round(y*10000)/10000)}
 function tint(c,f,opacity){
  var hex='#';
  for(var i=1;i<6;i+=2){
   var a=parseInt(c.slice(i,i+2),16);
   hex+=('0'+Math.round(f<0?a*(1+f):a+(255-a)*f).toString(16)).slice(-2)
  }
  if(opacity!=null)hex+=('0'+Math.round(255*opacity).toString(16)).slice(-2);
  return hex
 }
 function bodyRamp(c){
  return ramp(c,[[0,.12],[.17,.15],[.46,.04],[.8,-.025],[1,-.10]])
 }
 function ramp(c,stops,vertical){
  return {horizontal:!vertical,stops:stops.map(function(s){return {position:s[0],color:tint(c,s[1],s[2])}})}
 }
 function path(section,name,p,col){items.push({type:'path',section:section,name:name,path:p,color:col})}
 function text(section,name,s,x,y,size,color,bold){
  items.push({type:'text',section:section,name:name,text:String(s),x:x,y:y,size:size,color:color,bold:bold})
 }
 function gridLine(x1,x2,y,index){
  if(x2-x1<.001)return;
  items.push({type:'path',section:'水平网格',name:index===0?'基线':'刻度 '+ticks[index],
    path:'M'+coord(x1,y)+'L'+coord(x2,y),stroke:index===0?'#958F88':'#DCD9D5',weight:index===0?1.5:1})
 }
 ticks.forEach(function(t,j){
  var yy=bottom-(bottom-top)*j/d.steps;
  if(d.grid){
   var start=left;
   if(d.showValues)d.values.forEach(function(v,i){
    var ty=bottom-(bottom-top)*v/d.max-shift;
    if(Math.abs(yy-ty)<numSize*.6){
     var center=left+step*(i+.5),cut=Math.min(step*.49,Math.max(rx,lengthOf(String(v))*numSize*.51+2*u));
     gridLine(start,center-cut,yy,j);start=center+cut
    }
   });
   gridLine(start,right,yy,j)
  }
  if(d.axis){
   text('纵轴刻度',t,t,left-18*u,yy,16*u,'#817C76',false);
   items[items.length-1].align='right'
  }
 });
 var cylinders=[];
 d.values.forEach(function(value,i){
  var cx=left+step*(i+.5),l=cx-rx,r=cx+rx;
  var y=bottom-(bottom-top)*value/d.max;
  var col=barColor(d,i);
  var glassColor='#9B9996';
  var id=('0'+(i+1)).slice(-2)+' / '+d.labels[i];
  function curve(c1,c2,p){return 'C'+c1+' '+c2+' '+p}
  function half(y,direction,sign){
   var from=cx-direction*rx,to=cx+direction*rx,a=y+sign*ry;
   return curve(coord(from,y+sign*k*ry),coord(cx-direction*k*rx,a),coord(cx,a))+
   curve(coord(cx+direction*k*rx,a),coord(to,y+sign*k*ry),coord(to,y))
  }
  function oval(at){return 'M'+coord(l,at)+half(at,1,-1)+half(at,-1,1)+'Z'}
  function body(at){return 'M'+coord(l,at)+half(at,1,1)+'L'+coord(r,bottom)+half(bottom,-1,1)+'Z'}
  if(d.reflect&&value>0){
   var end=bottom+ry+reflection;
   path(id,'倒影','M'+coord(l,bottom)+half(bottom,1,1)+'L'+coord(r,end)+'L'+coord(l,end)+'Z',ramp('#696562',[[0,.05,.14],[.53,.16,.05],[1,.46,0]],true))
  }
  if(d.glass){
   path(id,'透明柱身',body(top),ramp(glassColor,[[0,0,.32],[.23,.22,.20],[.54,.34,.135],[.83,.23,.19],[1,.02,.27]]));
   path(id,'透明顶面',oval(top),ramp(glassColor,[[0,.05,.23],[.36,.32,.14],[.68,.36,.15],[1,.04,.24]]))
  }
  if(value>0){
   path(id,'数值柱身',body(y),bodyRamp(col));
   path(id,'椭圆顶面',oval(y),ramp(col,[[0,.50],[.44,.43],[1,.29]]))

  }
  cylinders.push({x:cx,y:y,color:col,value:value})
 });
 cylinders.forEach(function(b,i){
  if(d.showValues)text('数值',d.labels[i]+' · '+b.value,b.value,b.x,b.y-shift,numSize,tint(b.color,-.33),true);
  if(d.showLabels)text('横轴标签',d.labels[i],xNames[i],b.x,bottom+ry+32*u,catSize,'#53483D',d.bottomMode==='label')
 });
 if(!cylinders.some(function(c){return c.value>0})&&!d.glass&&!d.showValues&&!d.showLabels)throw Error('数值均为 0，请开启外柱或文字显示');
 return {w:w,h:h,items:items,data:d,bars:cylinders,top:top,bottom:bottom}
}

// GBY-Bar Chart. Only groups created by this plugin can be explicitly updated.
var sk=require('sketch/dom'),ui=require('sketch/ui'),store=require('sketch/settings');
var sessionKey='local.gby.sketch.bar.shelf',dataKey='gbyBar.v1';
function currentBar(doc){
 if(!doc)return null;
 var layers=doc.selectedLayers.layers;
 if(layers.length!==1||['Group','Artboard','Frame'].indexOf(layers[0].type)<0)return null;
 var g=layers[0],data;
 try{data=store.layerSettingForKey(g,dataKey);if(!data)return null;
 var legacyIndex=!data.axisLabelVersion&&data.bottomMode==='index';
 data=checkBar(data);
 if(legacyIndex)data.bottomMode='label';}catch(e){return null}
 var w=gbyPixel(g.frame.width),h=gbyPixel(g.frame.height);
 if(w>=120&&w<=4096&&h>=60&&h<=3072){data.width=w;data.height=h}
 return {group:g,data:data,key:doc.id+'/'+g.id}
}
function makeBar(raw){
 var sc=barScene(raw);
 // Explicitly empty fills keep Sketch from applying a default frame background.
 var result=new sk.Group.Graphic({name:'GBY-Bar Chart / 立体圆柱',frame:{x:0,y:0,width:sc.w,height:sc.h},style:{fills:[],borders:[]}});
 var parts=Object.create(null),order=[];
 function paint(col){
  if(typeof col==='string')return {fillType:'Color',color:col};
  return {fillType:'Gradient',gradient:{gradientType:'Linear',
   from:col.horizontal?{x:0,y:0.5}:{x:0.5,y:0},
   to:col.horizontal?{x:1,y:0.5}:{x:0.5,y:1},
   stops:col.stops}}
 }
 sc.items.forEach(function(i){
  if(!parts[i.section]){
   parts[i.section]=new sk.Group({name:i.section});order.push(i.section)
  }
  var node;
  if(i.type==='text'){
   node=new sk.Text({text:i.text,style:{fontFamily:/[^\x00-\xff]/.test(i.text)?'PingFang SC':'Helvetica Neue',fontSize:i.size,fontWeight:i.bold?9:6,textColor:i.color}});
   if(typeof node.adjustToFit==='function')node.adjustToFit();
   node.frame.x=i.x-node.frame.width/(i.align==='right'?1:2);node.frame.y=i.y-node.frame.height/2;
  }else{
   node=sk.ShapePath.fromSVGPath(i.path);
   if(!node)throw Error('无法生成柱体，请检查数值和上限');
   node=sk.fromNative(node.sketchObject);
   if(i.stroke){
    var border=paint(i.stroke);border.thickness=i.weight;border.position='Center';
    node.style.fills=[];node.style.borders=[border]
   }else{
    var fill=paint(i.color);node.style.fills=[fill];node.style.borders=[]
   }
  }
  node.name=i.name;node.parent=parts[i.section];
  if(i.type==='text'){
   node.horizontalSizing=sk.FlexSizing.Fit;
   node.verticalSizing=sk.FlexSizing.Fit;
   node.horizontalPins=sk.Pin.None;node.verticalPins=sk.Pin.None
  }
 });
 order.forEach(function(k){var layer=parts[k];layer.adjustToFit();layer.parent=result});
 result.style.fills=[];result.style.borders=[];
 return result
}
function placeBar(doc,raw,updateKey){
 if(!doc)throw Error('请先打开一个 Sketch 文档');
 var data=checkBar(raw),made=makeBar(data),page=doc.selectedPage,sel=doc.selectedLayers.layers;
 var item=sel.length===1?sel[0]:null,target=updateKey?currentBar(doc):null;
 var parent=page,x=0,y=0,zoom=false,index=-1;
 if(updateKey&&(!target||target.key!==updateKey))throw Error('选区已变化，请重新选择要更新的柱状图');
 if(item){
  for(var a=item;a&&a.type!=='Page';a=a.parent)if(a.locked)throw Error('请先解锁图层和父级');
 }
 if(target){
  parent=item.parent;index=item.index;
  x=item.frame.x+(item.frame.width-made.frame.width)/2;y=item.frame.y+(item.frame.height-made.frame.height)/2;
  made.name=item.name;made.transform=item.transform
 }else if(item&&item.isFrame&&!item.isGraphicFrame&&!currentBar(doc)){
  parent=item;x=(item.frame.width-made.frame.width)/2;y=(item.frame.height-made.frame.height)/2;
 }else if(item&&item.parent&&['Page','Group','Artboard','SymbolMaster'].indexOf(item.parent.type)>=0){
  parent=item.parent;x=item.frame.x+item.frame.width+24;y=item.frame.y+(item.frame.height-made.frame.height)/2;
 }else{
  zoom=true;
  page.layers.forEach(function(l){x=Math.max(x,l.frame.x+l.frame.width+24)})
 }
 if(!parent||parent.stackLayout)throw Error('请在普通画框或页面上插入柱状图');
 made.frame.x=Math.round(x);made.frame.y=Math.round(y);
 var ctrl=doc.sketchObject.windowControllers().firstObject();
 var undo=doc.sketchObject.undoManager()||(ctrl&&ctrl.window()&&ctrl.window().undoManager());
 if(undo)undo.beginUndoGrouping();
 try{
  made.parent=parent;
  if(!made.parent||made.parent.id!==parent.id)throw Error('无法加入目标图层');
  made.style.fills=[];made.style.borders=[];
  store.setLayerSettingForKey(made,dataKey,data);
  if(target)made.index=index+1;
  doc.selectedLayers.layers=[made];
  if(undo)undo.setActionName(target?'更新柱状图':'生成柱状图');
  if(target)item.remove()
 }catch(e){
  if(made.parent)made.remove();
  try{doc.selectedLayers.layers=sel}catch(ignore){}
  throw e
 }finally{if(undo)undo.endUndoGrouping()}
 if(zoom){try{doc.centerOnLayer(made)}catch(ignore){}}
 return made
}

// Layer resize actions change the point size of live labels, never their glyph geometry.
function refitChartLabels(g){
 if(!g||!g.isGraphicFrame||g.locked)return 0;
 var ref=store.layerSettingForKey(g,dataKey);
 if(!ref||ref.liveType!==1||!ref.followText)return 0;
 for(var a=g.parent;a&&a.type!=='Page';a=a.parent)if(a.locked)return 0;
 var width=Number(g.frame.width),height=Number(g.frame.height);
 if(!(width>0&&height>0&&isFinite(width)&&isFinite(height)))return 0;
 var sc=barScene(ref),ratio=Math.min(width/sc.w,height/sc.h);
 var labels=Object.create(null),count=0;
 sc.items.forEach(function(item){
  if(item.type!=='text')return;
  if(!labels[item.section])labels[item.section]=[];
  labels[item.section].push(item)
 });
 g.layers.forEach(function(section){
  var plan=labels[section.name];
  if(!plan||section.locked||section.type!=='Group'||section.layers.length!==plan.length)return;
  section.layers.forEach(function(label,i){
   if(label.type!=='Text'||label.locked)return;
   var p=plan[i],size=Math.max(.1,Math.round(p.size*ratio*1000)/1000);
   var left=p.x/sc.w*width,mid=p.y/sc.h*height,anchor=p.align==='right'?1:.5;
   if(Math.abs(label.style.fontSize-size)>.001){
    label.style.fontSize=size;
    if(typeof label.adjustToFit==='function')label.adjustToFit();
    count++
   }
   var x=left-section.frame.x-label.frame.width*anchor;
   var y=mid-section.frame.y-label.frame.height/2;
   if(Math.abs(label.frame.x-x)>.03){label.frame.x=x;count++}
   if(Math.abs(label.frame.y-y)>.03){label.frame.y=y;count++}
  })
 });
 return count
}
function barResizeAction(context){
 try{
  var ctx=context.actionContext,raw=ctx&&ctx.layers;
  if(!raw)return;
  var len=typeof raw.count==='function'?raw.count():raw.length;
  for(var i=0;i<len;i++){
   var n=typeof raw.objectAtIndex==='function'?raw.objectAtIndex(i):raw[i];
   var g=n&&n.sketchObject?n:sk.fromNative(n);
   refitChartLabels(g)
  }
 }catch(ignore){}
}

// The last expanded GBY panel owns the wide slot. No panel opens a peer.
var ownerKey='local.gby.sidebar.active.v1';
var peerKey='local.iconshelf.sketch.shelf2';
var isoKey='local.gby.sketch.projection25d.shelf';
var chartKey='local.gby.sketch.chart.shelf',splitKey='local.gby.sketch.splitshape.shelf',renameKey='local.gby.sketch.rename.shelf';
var railKey='local.pluginshelf.sketch.panel';
// All GBY panels occupy the same slot. Only the visible frame is limited by
// the current Sketch window. The rail and collapsed tabs never supply a width.
var gbyWidthKey='local.gby.sidebar.preferredWidth.v2';
var gbyPreferredWidth=248;
function gbyClampWidth(n){
 return Math.max(248,Math.min(1000,Math.round(n)))
}
function gbyStoreWidth(dict,width){
 dict.setObject_forKey(NSString.stringWithString(String(width)),gbyWidthKey);
 try{NSUserDefaults.standardUserDefaults().setInteger_forKey(width,gbyWidthKey)}catch(ignore){}
}
function gbyReadWidth(dict){
 var n=Number(dict.objectForKey(gbyWidthKey));
 if(!(n>=248&&n<=1000)){
  try{n=Number(NSUserDefaults.standardUserDefaults().integerForKey(gbyWidthKey))}catch(ignore){}
  if(!(n>=248&&n<=1000)){
   // Migrate once, before changing ownership, preferring the open panel.
   var active=String(dict.objectForKey(ownerKey));
   var view=gbySessions.indexOf(active)>=0?dict.objectForKey(active):null;
   n=view?Number(view.frame().size.width):0;
   if(!(n>=248)){
    try{n=Number(require('sketch/settings').settingForKey('gbyWidth.v1'))}catch(ignore){}
   }
   n=isFinite(n)&&n>0?gbyClampWidth(n):248;
   gbyStoreWidth(dict,n);
  }else{
   dict.setObject_forKey(NSString.stringWithString(String(n)),gbyWidthKey);
  }
 }
 gbyPreferredWidth=gbyClampWidth(n);
}
var gbySessions=["local.iconshelf.sketch.shelf2", "local.gby.sketch.projection25d.shelf", "local.gby.sketch.chart.shelf", "local.gby.sketch.splitshape.shelf", "local.gby.sketch.rename.shelf", "local.gby.sketch.line.shelf", "local.gby.sketch.cloud.shelf", "local.gby.sketch.bar.shelf", "local.gby.sketch.heat.shelf", "local.gby.sketch.thiings.shelf", "local.gby.sketch.chinalogo.shelf", "local.gby.sketch.jelly.shelf"];
function notifyPanels(dict){
  gbySessions.concat(railKey).forEach(function(key){
    if(key===sessionKey)return;
    var view=dict.objectForKey(key);
    if(view&&view.respondsToSelector('evaluateJavaScript:completionHandler:')){
      view.evaluateJavaScript_completionHandler('window.gbyLayoutSync && window.gbyLayoutSync()',null)
    }
  })
}
function setSlot(dict,expanded){
  if(expanded)gbyReadWidth(dict);
  if(expanded)dict.setObject_forKey(NSString.stringWithString(sessionKey),ownerKey);
  else if(String(dict.objectForKey(ownerKey))===sessionKey)dict.removeObjectForKey(ownerKey);
  notifyPanels(dict)
}
// Use the AppKit window and the visible split panes only. Never change a
// divider, Sketch's view constraints, or the size of a document view.
function activeHost(){
  var ctrl=NSDocumentController.sharedDocumentController();
  var doc=ctrl.currentDocument(),docs=ctrl.documents();
  if(!doc&&docs.count()===1)doc=docs.firstObject();
  if(!doc){
    var app=NSApplication.sharedApplication(),ordered=app.orderedWindows();
    for(var j=0;j<ordered.count();j++){
      var candidate=ordered.objectAtIndex(j);
      if(!candidate.isVisible()||!candidate.windowController())continue;
      var source=candidate.windowController().document();
      if(source&&docs.containsObject(source))return candidate;
    }
  }
  if(!doc)return null;
  var ctrls=doc.windowControllers();
  var main=NSApplication.sharedApplication().mainWindow(),visible=null;
  for(var i=0;i<ctrls.count();i++){
    var w=ctrls.objectAtIndex(i).window();
    if(w && w.isVisible()){
      if(main && w.windowNumber()===main.windowNumber())return w;
      if(!visible)visible=w;
    }
  }
  return visible;
}
// The same split can report [sidebar, canvas, inspector] or
// [sidebar, inspector, canvas]. Never infer geometry from subview indices.
function gbyCanvas(root){
  var bounds=root.bounds(),left=Number(bounds.origin.x),right=left+Number(bounds.size.width);
  function box(view){
    var f=view.convertRect_toView(view.bounds(),root);
    var x=Number(f.origin.x),width=Number(f.size.width);
    if(width<15 || x+width<=left || x>=right)return null;
    return {left:Math.max(left,x),right:Math.min(right,x+width)};
  }
  try{
    var host=root.window(),doc=host.windowController().document();
    var view=doc&&doc.contentDrawView();
    if(view&&view.window()&&view.window().isEqual(host)&&!view.isHidden()){
      var canvas=box(view);
      if(canvas)return canvas;
    }
  }catch(ignore){}
  // A document may still be attaching its drawing view during tab switches.
  var subs=root.subviews();
  for(var i=0;i<subs.count();i++){
    var split=subs.objectAtIndex(i);
    if(!split.isKindOfClass(NSSplitView.class())||!split.isVertical()||split.isHidden())continue;
    var items=split.subviews(),visible=[];
    for(var j=0;j<items.count();j++){
      var item=items.objectAtIndex(j);
      if(item.isHidden()||split.isSubviewCollapsed(item))continue;
      var rect=box(item);
      if(rect)visible.push(rect);
    }
    visible.sort(function(a,b){return a.left-b.left});
    if(visible.length===3)return visible[1];
    if(visible.length===2){
      var first=visible[0],last=visible[1];
      return first.right-first.left>last.right-last.left?first:last;
    }
    if(visible.length===1)return visible[0];
  }
  return {left:left,right:right-Math.min(262,(right-left)*.29)};
}

function shelfFrame(root,mini){
  var b=root.bounds(),canvas=gbyCanvas(root),edge=canvas.right,canvasLeft=canvas.left;
  var top=50,dock=NSThread.mainThread().threadDictionary(),rail=dock.objectForKey(railKey);
  var mounted=gbySessions.filter(function(k){return !!dock.objectForKey(k)});
  var room=Math.floor(edge-canvasLeft)-((rail||mounted.length>1)?44:0);
  if(mini){
    var active=String(dock.objectForKey(ownerKey));
    var other=mounted.indexOf(active)>=0?dock.objectForKey(active):null;
    if(other&&other.window()&&other.window().isEqual(root.window()))edge-=Math.max(248,Math.round(other.frame().size.width));
    var tabs=mounted.filter(function(k){return k!==active});
    top+=50*Math.max(0,tabs.indexOf(sessionKey));
    var handleY=b.origin.y+(root.isFlipped()?top:b.size.height-top-44);
    return NSMakeRect(Math.floor(edge-44),Math.round(handleY),44,44);
  }
  var width=gbyClampWidth(Math.min(gbyPreferredWidth,room));
  var y=b.origin.y+(root.isFlipped()?top:0);
  return NSMakeRect(Math.floor(edge-width),Math.round(y),width,Math.max(100,Math.floor(b.size.height-top)));
}
// Paint only the strip behind Sketch's own top controls. The two existing
// panes keep their positions, and the native toolbar stays above the strip.
function backdropHost(root,rect){
  var subs=root.subviews(),point=rect.origin.x+rect.size.width/2;
  var pane=null;
  for(var i=0;i<subs.count();i++){
    var split=subs.objectAtIndex(i);
    if(!split.isKindOfClass(NSSplitView.class())||!split.isVertical()||split.isHidden())continue;
    var sections=split.subviews();
    for(var j=0;j<sections.count();j++){
      var part=sections.objectAtIndex(j),frame=part.convertRect_toView(part.bounds(),root);
      if(!part.isHidden() && frame.origin.x<point && point<frame.origin.x+frame.size.width){pane=part;break}
    }
    break;
  }
  for(var depth=0;pane&&depth<6;depth++){
    var kids=pane.subviews(),base=null,sz=pane.bounds().size;
    for(var k=0;k<kids.count();k++){
      var child=kids.objectAtIndex(k);
      if(child.isHidden()||child.frame().size.width<sz.width*.94||child.frame().size.height<sz.height*.94)continue;
      if(base)return base;
      base=child;
    }
    pane=base;
  }
  return null;
}
// Ask the owning view to release its timers, native handles and layout slot.
// A second close, or closing a folded panel, must never toggle another tool.
function onClose(context){
  var view=NSThread.mainThread().threadDictionary().objectForKey(sessionKey);
  if(!view)return;
  view.evaluateJavaScript_completionHandler("window.webkit.messageHandlers.barView.postMessage(JSON.stringify({op:'close'}))",null);
}
function onRun(context){
  var dict=NSThread.mainThread().threadDictionary(),old=dict.objectForKey(sessionKey);
  if(old){old.evaluateJavaScript_completionHandler('window.toggleBar && window.toggleBar()',null);return}
  var hostWindow=activeHost();
  if(!hostWindow){ui.message('请先打开一个 Sketch 文档');return}
  gbyReadWidth(dict);
  var fiber=require('sketch/async').createFiber();
  var web,bridge,ctl,timer=null,dead=false,busy=false,lastKey=null,ready=false;
  var hostNum=null,prevBox='',mini=false,misses=0,nextPreview=0;
  var cap=null,capEdge=null,capKey='',night=false;
  function dropCap(){
    if(capEdge)capEdge.removeFromSuperview();
    if(cap)cap.removeFromSuperview();
    cap=null;capEdge=null;capKey='';
  }
  function paintStrip(back,frame,color){
    var box=NSBox.alloc().initWithFrame(frame);
    box.setTitlePosition(0);box.setBoxType(4);box.setBorderWidth(0);
    box.setCornerRadius(0);box.setTransparent(false);
    box.setFillColor(color);
    box.setAutoresizingMask(back.isFlipped()?33:9);
    back.addSubview(box);
    box.setFrame(frame);
    return box;
  }
  function updateCap(root,rect,token){
    if(mini){dropCap();return}
    var key=String(root.window().windowNumber())+':'+token+':'+String(night);
    if(cap&&capEdge&&capEdge.window()&&capKey===key&&cap.window()&&cap.window().isEqual(root.window()))return;
    try{
      var back=backdropHost(root,rect);
      if(back&&cap&&capEdge&&cap.superview()&&cap.superview().isEqual(back)&&capKey.split(':').pop()===String(night)){
        var bb=root.bounds(),yy=bb.origin.y+(root.isFlipped()?0:bb.size.height-50);
        cap.setFrame(back.convertRect_fromView(NSMakeRect(rect.origin.x,yy,rect.size.width,50),root));
        capEdge.setFrame(back.convertRect_fromView(NSMakeRect(rect.origin.x,yy,1,50),root));
        capKey=key;return
      }
      dropCap();
      if(!back)return;
      var b=root.bounds(),y=b.origin.y+(root.isFlipped()?0:b.size.height-50);
      var strip=NSMakeRect(rect.origin.x,y,rect.size.width,50);
      var mapped=back.convertRect_fromView(strip,root);
      var tone=night?NSColor.colorWithSRGBRed_green_blue_alpha(35/255,36/255,41/255,1):NSColor.whiteColor();
      cap=paintStrip(back,mapped,tone);
      // Continue the WebView's 1 pt --edge border under the toolbar.
      var line=night?NSColor.colorWithSRGBRed_green_blue_alpha(55/255,57/255,64/255,1):NSColor.colorWithSRGBRed_green_blue_alpha(237/255,237/255,237/255,1);
      capEdge=paintStrip(back,back.convertRect_fromView(NSMakeRect(strip.origin.x,strip.origin.y,1,strip.size.height),root),line);
      capKey=key;
    }catch(ignore){dropCap()}
  }

  function evalPanel(js){if(!dead&&web)web.evaluateJavaScript_completionHandler(js,null)}
  function clean(){
    if(dead)return;
    dead=true;dropCap();
    if(timer!==null){clearInterval(timer);timer=null}
    try{if(ctl)ctl.removeScriptMessageHandlerForName('barView')}catch(ignore){}
    if(web){web.stopLoading();web.removeFromSuperview()}
    if(dict.objectForKey(sessionKey)){
      dict.removeObjectForKey(sessionKey);setSlot(dict,false)
    }
  }
  function finish(){if(dead)return;clean();setTimeout(function(){fiber.cleanup()},20)}
  function update(force){
    if(dead||mini||!ready||busy)return;
    try{
      var selection=currentBar(sk.getSelectedDocument()),key=selection?selection.key+'/'+selection.data.width+'x'+selection.data.height:'';
      if(!force&&key===lastKey)return;
      if(selection&&selection.data.followText&&lastKey&&key!==lastKey&&lastKey.indexOf(selection.key+'/')===0){
        try{refitChartLabels(selection.group)}catch(ignore){}
      }
      lastKey=key;
      var info=selection?{key:selection.key,data:selection.data}:null;
      evalPanel('window.barSelection('+JSON.stringify(info)+')')
    }catch(ignore){}
  }
  // The AppKit backing surface extends beyond the rounded HTML button.
  // Mask its two left corners (minX/minY and minX/maxY) only when folded.
  var clipped=false;
  function clipHandle(){
    if(mini===clipped)return;
    var layer=web.layer();
    if(!layer||!layer.respondsToSelector('setMaskedCorners:'))return;
    layer.setMaskedCorners(mini?5:15);
    layer.setCornerRadius(mini?11:0);
    layer.setMasksToBounds(mini);
    clipped=mini;
  }
  function gbyResize(data){
    if(mini||!web||!web.window()||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    if(typeof data.width!=='number'||!isFinite(data.width))return;
    var requested=gbyClampWidth(data.width);
    if(requested!==gbyPreferredWidth){
      gbyPreferredWidth=requested;
      attach(web.window());
    }
    if(data.commit===true){
      gbyStoreWidth(dict,gbyPreferredWidth);
      notifyPanels(dict);
    }
  }
  function gbyTrackRail(rect,host){
    if(mini||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    var rail=dict.objectForKey(railKey);
    if(!rail||!rail.superview()||!rail.superview().isEqual(host.contentView()))return;
    var f=rail.frame(),x=rect.origin.x-f.size.width;
    if(Number(f.origin.x)!==x)rail.setFrameOrigin(NSMakePoint(x,f.origin.y));
  }
  function attach(host){
    var folded=String(dict.objectForKey(ownerKey))!==sessionKey;
    if(mini!==folded){
      mini=folded;
      nextPreview=0;
      if(ready)evalPanel('window.syncBar('+String(mini)+')');
    }
    var root=host.contentView(),rect=shelfFrame(root,mini);
    var token=String(NSStringFromRect(rect)),num=host.windowNumber();
    updateCap(root,rect,token);
    if(hostNum!==num || !web.superview() || !web.superview().isEqual(root)){
      web.removeFromSuperview();
      web.setAutoresizingMask(mini?(root.isFlipped()?33:9):17);
      web.setFrame(rect);
      root.addSubview(web);
      hostNum=num;
      prevBox=token;
    }else if(prevBox!==token || String(NSStringFromRect(web.frame()))!==token){
      web.setAutoresizingMask(mini?(root.isFlipped()?33:9):17);
      web.setFrame(rect);prevBox=token;
    }
    if(!mini)gbyTrackRail(rect,host);
    clipHandle();
  }

  function follow(){
    if(dead)return;
    try{
      var host=activeHost();
      if(!host){
        if(++misses>=5&&NSDocumentController.sharedDocumentController().documents().count()===0)finish();
        return;
      }
      attach(host);misses=0;
      if(!mini&&Date.now()>=nextPreview){
        nextPreview=Date.now()+480;
        update(false)
      }
    }catch(e){if(++misses>6)finish()}
  }
  function receive(body){
    if(dead||busy)return;
    var data=JSON.parse(String(body));
    if(data.op==='close'){finish();return}
    if(data.op==='ready'||data.op==='appearance'){
      night=!!data.night;
      if(data.op==='ready')ready=true;
      if(web.window())attach(web.window());
      if(data.op==='ready'){evalPanel('window.syncBar('+String(mini)+')');update(true)}
      return
    }
    if(data.op==='gbyWidth'){gbyResize(data);return}
    if(data.op==='syncDock'){follow();return}
    if(data.op==='shrink'){
      setSlot(dict,!data.value);
      follow();return
    }
    if(mini||String(dict.objectForKey(ownerKey))!==sessionKey)return;
    if(data.op!=='create')return;
    busy=true;
    try{
      var doc=sk.getSelectedDocument();
      placeBar(doc,data.data,data.key);
      busy=false;update(true);
      evalPanel('window.completed(true,'+JSON.stringify(data.key?'已更新选中的柱状图':'已生成可编辑的柱状图')+')')
    }catch(e){
      busy=false;update(false);
      evalPanel('window.completed(false,'+JSON.stringify(String(e.message||'无法生成柱状图'))+')')
    }
  }
  try{
    var url=context.plugin.urlForResourceNamed('panel.html');
    if(!url)throw Error('找不到侧栏文件');
    var conf=WKWebViewConfiguration.alloc().init();
    ctl=conf.userContentController();
    var ident='GBYBarDock'+String(NSUUID.UUID().UUIDString()).split('-').join('');
    var factory=MOClassDescription.allocateDescriptionForClassWithName_superclass(ident,NSObject);
    factory.addInstanceMethodWithSelector_function('userContentController:didReceiveScriptMessage:',function(c,msg){
      if(!dead&&msg.frameInfo().isMainFrame())receive(msg.body())
    });
    factory.registerClass();
    bridge=NSClassFromString(ident).new();
    ctl.addScriptMessageHandler_name(bridge,'barView');
    web=WKWebView.alloc().initWithFrame_configuration(shelfFrame(hostWindow.contentView(),false),conf);
    dict.setObject_forKey(web,sessionKey);setSlot(dict,true);
    fiber.onCleanup(function(){if(!dead)clean()});
    attach(hostWindow);timer=setInterval(follow,250);
    web.loadFileURL_allowingReadAccessToURL(url,url.URLByDeletingLastPathComponent());
  }catch(e){clean();ui.alert('无法打开 GBY-Bar Chart',String(e));fiber.cleanup()}
}
