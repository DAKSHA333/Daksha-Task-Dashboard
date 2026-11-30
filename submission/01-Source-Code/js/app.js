angular.module('taskApp').controller('DashboardController', ['$scope', '$timeout', 'TaskStore', 'TaskApi', function ($scope, $timeout, TaskStore, TaskApi) {
  $scope.view = 'tasks';
  $scope.statuses = ['Pending', 'In Progress', 'Completed'];
  $scope.priorities = ['High', 'Medium', 'Low'];
  $scope.filters = ['All tasks'].concat($scope.statuses);
  $scope.nonBlank = /\S/;
  $scope.showDescriptions = true;
  $scope.remoteTasks = [];
  $scope.dismissMessage = function () { $scope.message = ''; };
  function id() { return 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2); }
  function date(offset) { var d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+offset); return d; }
  function samples() {
    return [
      ['Build the dashboard layout','Create a responsive workspace for the AngularJS assignment.','High',2,'In Progress'],
      ['Set up AngularJS modules','Connect the application module, controller and services.','High',-1,'Completed'],
      ['Implement task form validation','Validate required fields and display helpful error messages.','High',1,'Pending'],
      ['Connect the sample REST API','Use $http to fetch tasks and send a demonstration POST request.','Medium',3,'In Progress'],
      ['Test the mobile experience','Check forms, filtering and navigation on smaller screens.','Medium',4,'Pending'],
      ['Prepare the technical walkthrough','Document the concepts used across all three days.','Low',5,'Pending']
    ].map(function (v) { return {id:id(),title:v[0],description:v[1],priority:v[2],dueDate:date(v[3]),status:v[4]}; });
  }
  try { $scope.tasks = TaskStore.load() || samples(); }
  catch (error) { $scope.tasks = samples(); $scope.storageError = 'Saved tasks could not be read. Sample tasks are shown; changes will replace unreadable browser data.'; }
  $scope.persist = function () {
    try { TaskStore.save($scope.tasks); $scope.storageError = ''; }
    catch (error) { $scope.storageError = 'Browser storage is unavailable. Changes work in this session but may be lost on reload.'; }
  };
  $scope.resetFilters = function () { $scope.query=''; $scope.filterStatus='All tasks'; $scope.filterPriority=''; $scope.sort='due'; };
  $scope.resetFilters();
  $scope.matches = function (t) { var q=($scope.query || '').toLowerCase().trim(); return (!$scope.filterPriority || t.priority===$scope.filterPriority) && ($scope.filterStatus==='All tasks' || t.status===$scope.filterStatus) && (t.title+' '+t.description).toLowerCase().indexOf(q)!==-1; };
  $scope.sortKey = function (t) { if ($scope.sort==='priority') { return $scope.priorities.indexOf(t.priority); } if ($scope.sort==='newest') { return -$scope.tasks.indexOf(t); } return t.dueDate ? new Date(t.dueDate).getTime() : Infinity; };
  $scope.count = function (status) { return $scope.tasks.filter(function (t) { return t.status===status; }).length; };
  $scope.completion = function () { return $scope.tasks.length ? Math.round($scope.count('Completed')/$scope.tasks.length*100) : 0; };
  $scope.isOverdue = function (t) { return t.dueDate && t.status!=='Completed' && new Date(t.dueDate) < date(0); };
  $scope.openEditor = function (task) {
    $scope.editingId = task ? task.id : null;
    $scope.draft = task ? angular.copy(task) : {priority:'Medium', status:'Pending'};
    $scope.taskForm.$setPristine(); $scope.taskForm.$setUntouched();
    document.getElementById('editor').showModal();
    $timeout(function () { document.getElementById('title').focus(); });
  };
  $scope.closeEditor = function () { document.getElementById('editor').close(); };
  $scope.saveTask = function (form) {
    if (form.$invalid) { return; }
    var task = angular.copy($scope.draft); task.title=task.title.trim(); task.description=task.description.trim();
    if ($scope.editingId) { var index=$scope.tasks.findIndex(function (t) { return t.id===$scope.editingId; }); if (index<0) { return; } $scope.tasks[index]=task; }
    else { task.id=id(); $scope.tasks.push(task); }
    $scope.persist(); $scope.message=$scope.editingId ? 'Task updated.' : 'Task created.'; $scope.closeEditor();
  };
  $scope.toggleComplete = function (task) { task.status=task.status==='Completed' ? 'Pending' : 'Completed'; $scope.persist(); };
  $scope.askDelete = function (task) { $scope.deleting=task; document.getElementById('delete-dialog').showModal(); };
  $scope.cancelDelete = function () { document.getElementById('delete-dialog').close(); };
  $scope.confirmDelete = function () { $scope.tasks=$scope.tasks.filter(function (t) { return t.id!==$scope.deleting.id; }); if ($scope.apiTaskId===$scope.deleting.id) { $scope.apiTaskId=null; } $scope.persist(); $scope.cancelDelete(); $scope.message='Task deleted.'; };
  function errorMessage(response) { return response.status>0 ? 'Request failed (HTTP '+response.status+'). Please try again.' : 'Could not reach the API. Check your connection and retry (15-second timeout).'; }
  $scope.fetchTasks = function () {
    if ($scope.loading) { return; } $scope.loading=true; $scope.getError=''; $scope.getStatus=null;
    TaskApi.getTasks().then(function (r) { $scope.remoteTasks=r.data; $scope.getStatus=r.status; }, function (r) { $scope.getError=errorMessage(r); }).finally(function () { $scope.loading=false; });
  };
  $scope.isImported = function (apiId) { return $scope.tasks.some(function (t) { return t.apiId===apiId; }); };
  $scope.importTask = function (remote) {
    if ($scope.isImported(remote.id)) { return; }
    $scope.tasks.push({id:id(),apiId:remote.id,title:remote.title,description:'Imported from JSONPlaceholder. Edit this task to add your own details and deadline.',priority:'Medium',dueDate:null,status:remote.completed ? 'Completed' : 'Pending'});
    $scope.persist(); $scope.message='Sample task imported. Its deadline is not set; use Edit to add one.';
  };
  $scope.sendTask = function () {
    var task=$scope.tasks.find(function (t) { return t.id===$scope.apiTaskId; });
    if (!task || $scope.sending) { return; } $scope.sending=true; $scope.postError=''; $scope.postResponse=null;
    TaskApi.createTask(task).then(function (r) { $scope.postResponse=r.data; $scope.postStatus=r.status; }, function (r) { $scope.postError=errorMessage(r); }).finally(function () { $scope.sending=false; });
  };
}]);
