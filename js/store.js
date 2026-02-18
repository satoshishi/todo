const TASKS_KEY  = 'todo_tasks';
const TAGS_KEY   = 'todo_tags';
const FILTER_KEY = 'todo_filter';
const SORT_KEY   = 'todo_sort';

const DEFAULT_FILTER = {
  priorityMin: 0,
  priorityMax: 100,
  tags: [],
  dueFrom: null,
  dueTo: null,
};

const DEFAULT_SORT = {
  field: 'priority',
  direction: 'desc',
};

function parse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export const store = {
  // ===== Tasks =====
  getTasks() {
    return parse(TASKS_KEY, []);
  },

  saveTasks(tasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  },

  addTask(task) {
    const tasks = this.getTasks();
    tasks.push(task);
    this.saveTasks(tasks);
  },

  updateTask(id, patch) {
    const tasks = this.getTasks();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return false;
    tasks[idx] = { ...tasks[idx], ...patch, updatedAt: new Date().toISOString() };
    this.saveTasks(tasks);
    return true;
  },

  deleteTask(id) {
    const tasks = this.getTasks().filter(t => t.id !== id);
    this.saveTasks(tasks);
  },

  /**
   * 時間超過したタスクを削除する（locked=true は除外）
   * @returns {number} 削除件数
   */
  sweepExpired() {
    const now = Date.now();
    const tasks = this.getTasks();
    const before = tasks.length;
    const remaining = tasks.filter(t => {
      if (!t.dueAt) return true;
      if (t.locked) return true;
      return new Date(t.dueAt).getTime() > now;
    });
    if (remaining.length < before) {
      this.saveTasks(remaining);
    }
    return before - remaining.length;
  },

  // ===== Tags =====
  getTags() {
    return parse(TAGS_KEY, []);
  },

  saveTags(tags) {
    localStorage.setItem(TAGS_KEY, JSON.stringify(tags));
  },

  addTag(name) {
    const trimmed = name.trim();
    if (!trimmed) return false;
    const tags = this.getTags();
    if (tags.includes(trimmed)) return false;
    tags.push(trimmed);
    this.saveTags(tags);
    return true;
  },

  deleteTag(name) {
    const tags = this.getTags().filter(t => t !== name);
    this.saveTags(tags);
    // タスクからも削除
    const tasks = this.getTasks().map(t => ({
      ...t,
      tags: t.tags.filter(tag => tag !== name),
    }));
    this.saveTasks(tasks);
  },

  renameTag(oldName, newName) {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) return false;
    const tags = this.getTags();
    const idx = tags.indexOf(oldName);
    if (idx === -1) return false;
    if (tags.includes(trimmed)) return false;
    tags[idx] = trimmed;
    this.saveTags(tags);
    // タスクのタグも更新
    const tasks = this.getTasks().map(t => ({
      ...t,
      tags: t.tags.map(tag => tag === oldName ? trimmed : tag),
    }));
    this.saveTasks(tasks);
    return true;
  },

  // ===== Filter =====
  getFilter() {
    return { ...DEFAULT_FILTER, ...parse(FILTER_KEY, {}) };
  },

  saveFilter(filter) {
    localStorage.setItem(FILTER_KEY, JSON.stringify(filter));
  },

  // ===== Sort =====
  getSort() {
    return { ...DEFAULT_SORT, ...parse(SORT_KEY, {}) };
  },

  saveSort(sort) {
    localStorage.setItem(SORT_KEY, JSON.stringify(sort));
  },
};
