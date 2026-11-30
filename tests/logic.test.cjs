// Dependency-free checks of the real controller and services with isolated adapters.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const registrations = {};
const moduleStub = {factory(name, factory) { registrations[name] = factory; return this; }, controller(name, controller) { registrations[name] = controller; return this; }};
const dialogs = {};
const context = vm.createContext({console, Date, Math, angular: {module() {return moduleStub;}, toJson: JSON.stringify, copy: structuredClone}, document: {getElementById(id) { return dialogs[id] ||= {open:false,showModal(){this.open=true;},close(){this.open=false;},focus(){}}; }}});
for (const file of ['services.js','app.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file),'utf8'),context);
let passed = 0;
function check(value, label) { assert.ok(value,label); console.log('PASS: '+label); passed++; }
function makeController(api) {
  const scope = {taskForm:{$setPristine(){},$setUntouched(){}}};
  let saved;
  registrations.DashboardController.at(-1)(scope, fn=>fn(), {load:()=>null,save(tasks){saved=structuredClone(tasks);}}, api);
  return {scope, saved:()=>saved};
}
(async()=>{
  let resolveGet, rejectGet, resolvePost, rejectPost, gets=0, posts=0;
  const api={getTasks(){gets++;return new Promise((resolve,reject)=>{resolveGet=resolve;rejectGet=reject;});},createTask(){posts++;return new Promise((resolve,reject)=>{resolvePost=resolve;rejectPost=reject;});}};
  const {scope:s,saved}=makeController(api);
  check(s.tasks.length===6 && s.count('Completed')===1,'Initial sample totals');
  s.openEditor(); s.draft={title:' Test ',description:' Description ',priority:'High',status:'Pending',dueDate:new Date()};
  s.saveTask({$invalid:true}); check(s.tasks.length===6,'Invalid submission guard');
  s.saveTask({$invalid:false}); check(s.tasks.length===7 && s.tasks[6].title==='Test' && saved().length===7,'Create, trim and persist');
  const t=s.tasks[6]; s.openEditor(t);s.draft.title='Unsaved';s.closeEditor();check(t.title==='Test','Cancel isolates edits');
  s.openEditor(t);s.draft.title='Edited';s.saveTask({$invalid:false});check(s.tasks[6].title==='Edited','Save edited task');
  s.query='edited';check(s.tasks.filter(s.matches).length===1,'Search filter');
  s.filterStatus='Completed';check(s.tasks.filter(s.matches).length===0,'Combined status/search filtering');
  s.resetFilters();s.filterPriority='Low';check(s.tasks.filter(s.matches).length===1,'Priority filtering');
  s.resetFilters();s.toggleComplete(s.tasks[6]);check(s.count('Completed')===2,'Completion toggle');
  s.message='Test';s.dismissMessage();check(s.message==='','Notification clears parent model');
  s.askDelete(s.tasks[6]);s.cancelDelete();check(s.tasks.length===7,'Delete cancellation');
  s.confirmDelete();check(s.tasks.length===6,'Delete confirmation');
  s.fetchTasks();s.fetchTasks();check(s.loading && gets===1,'GET loading and duplicate request guard');
  rejectGet({status:503});await new Promise(setImmediate);check(!s.loading && s.getError.includes('503'),'GET error cleanup');
  s.fetchTasks();resolveGet({status:200,data:[{id:1,title:'Remote task',completed:false}]});await new Promise(setImmediate);check(s.remoteTasks.length===1 && s.getStatus===200 && !s.getError,'GET retry success');
  s.importTask(s.remoteTasks[0]);s.importTask(s.remoteTasks[0]);check(s.tasks.length===7 && s.tasks[6].dueDate===null,'Import duplicate prevention, no invented deadline');
  s.apiTaskId=s.tasks[0].id;s.sendTask();s.sendTask();check(s.sending && posts===1,'POST in-flight guard');
  rejectPost({status:-1});await new Promise(setImmediate);check(!s.sending && s.postError.includes('connection'),'POST network failure cleanup');
  s.sendTask();resolvePost({status:201,data:{id:201}});await new Promise(setImmediate);check(s.postStatus===201 && !s.postError && s.tasks.length===7,'POST retry without duplicate local task');
  let raw=null;const store=registrations.TaskStore.at(-1)({localStorage:{getItem(){return raw;},setItem(k,v){raw=v;}}});
  store.save([]);check(store.load().length===0,'Empty saved collection remains empty');
  store.save(s.tasks);check(store.load()[0].dueDate instanceof Date,'Dates restored from storage');
  raw='{}';assert.throws(()=>store.load());passed++;console.log('PASS: Corrupt saved data rejected');
  const calls=[];const service=registrations.TaskApi.at(-1)({get(...args){calls.push(args);},post(...args){calls.push(args);}});
  service.getTasks();service.createTask({title:'Demo',status:'Completed'});
  check(calls[0][1].params.userId===1 && calls[1][1].completed===true && calls[1][2].timeout===15000,'Actual service GET parameters and POST payload');
  console.log(passed+' checks passed.');
})().catch(error=>{console.error(error);process.exit(1);});
