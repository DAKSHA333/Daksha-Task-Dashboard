/* Each service has one responsibility: browser storage or remote HTTP. */
angular.module('taskApp', [])
  .factory('TaskStore', ['$window', function ($window) {
    var key = 'daksha-taskfolio-v1';
    return {
      load: function () {
        var raw = $window.localStorage.getItem(key);
        if (!raw) { return null; }
        var tasks = JSON.parse(raw);
        if (!Array.isArray(tasks)) { throw new Error('Invalid saved tasks'); }
        var ids = {};
        tasks.forEach(function (t) {
          if (!t || typeof t.id !== 'string' || ids[t.id] || typeof t.title !== 'string' || typeof t.description !== 'string' || ['High','Medium','Low'].indexOf(t.priority) < 0 || ['Pending','In Progress','Completed'].indexOf(t.status) < 0) { throw new Error('Invalid saved task'); }
          ids[t.id] = true;
          if (t.dueDate) { t.dueDate = new Date(t.dueDate); if (isNaN(t.dueDate.getTime())) { throw new Error('Invalid date'); } }
        });
        return tasks;
      },
      save: function (tasks) { $window.localStorage.setItem(key, angular.toJson(tasks)); }
    };
  }])
  .factory('TaskApi', ['$http', function ($http) {
    var endpoint = 'https://jsonplaceholder.typicode.com/todos';
    return {
      getTasks: function () { return $http.get(endpoint, {params: {userId: 1}, timeout: 15000}); },
      createTask: function (task) { return $http.post(endpoint, {title: task.title, completed: task.status === 'Completed', userId: 1}, {timeout: 15000}); }
    };
  }]);
