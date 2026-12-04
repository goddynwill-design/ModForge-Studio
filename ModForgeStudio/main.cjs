const {app,BrowserWindow,ipcMain,shell,safeStorage}=require('electron');
const fs=require('node:fs'),path=require('node:path');
let win; const lock=app.requestSingleInstanceLock();
if(!lock) app.quit(); else {
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.whenReady().then(()=>{
 const dir=app.getPath('userData'), file=path.join(dir,'workspace.json'), backup=file+'.bak';
 const account=require('./account.cjs').createAccount({dir,safeStorage,shell,slug:require('./package.json').nexusApplicationReference||''});
 const read=()=>{for(const p of [file,backup]){try{const v=JSON.parse(fs.readFileSync(p,'utf8'));if(v&&Array.isArray(v.mods)&&Array.isArray(v.folders))return v}catch{}}return null};
 ipcMain.on('workspace:read',(e)=>{e.returnValue=read()});
 ipcMain.on('workspace:write',(e,v)=>{let fd; const tmp=file+'.tmp';try{if(!v||!Array.isArray(v.mods)||!Array.isArray(v.folders))throw Error('Invalid data');fs.mkdirSync(dir,{recursive:true});fd=fs.openSync(tmp,'w');fs.writeFileSync(fd,JSON.stringify(v,null,2));fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;if(fs.existsSync(file)){try{JSON.parse(fs.readFileSync(file,'utf8'));fs.copyFileSync(file,backup)}catch{}}fs.renameSync(tmp,file);e.returnValue={ok:true}}catch(err){if(fd!==undefined)try{fs.closeSync(fd)}catch{};e.returnValue={ok:false,error:String(err.message)}}});
 ipcMain.on('workspace:open',(e,url)=>{try{const u=new URL(url);if(['https:','http:'].includes(u.protocol))shell.openExternal(u.href)}catch{}});
 ipcMain.handle('nexus:public',async(e,url)=>{try{return {ok:true,data:await require('./nexus.cjs').lookup(url)}}catch(err){return {ok:false,error:String(err.message||err).slice(0,200)}}});
 const respond=fn=>async(e,...args)=>{try{return {ok:true,data:await fn(...args)}}catch(err){return {ok:false,error:String(err.message||err).slice(0,200)}}};
 ipcMain.handle('nexus:account',respond(()=>account.state()));
 ipcMain.handle('nexus:connect',respond(k=>account.connect(k)));
 ipcMain.handle('nexus:disconnect',respond(()=>account.disconnect()));
 ipcMain.handle('nexus:sso',respond(()=>account.sso()));
 ipcMain.handle('nexus:details',respond(url=>account.details(url)));
 ipcMain.handle('nexus:files',respond(url=>account.files(url)));
 ipcMain.handle('nexus:changelogs',respond(async(url,authenticated)=>authenticated?account.changelogs(url):require('./nexus.cjs').publicChangelogs(url)));
 win=new BrowserWindow({width:1450,height:920,minWidth:850,minHeight:600,backgroundColor:'#101318',title:'ModForge Studio',icon:path.join(__dirname,'icon.png'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());win.loadFile('index.html');
}); app.on('window-all-closed',()=>app.quit()); }
