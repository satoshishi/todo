import { store } from '../store.js';
import { sortTasks, filterTasks, isFilterActive } from '../utils.js';
import KanbanColumn from './KanbanColumn.js';
import TaskDetailModal from './TaskDetailModal.js';
import AddTaskModal from './AddTaskModal.js';
import FilterModal from './FilterModal.js';
import TagManagerModal from './TagManagerModal.js';

const { ref, computed, onMounted, onUnmounted } = Vue;

export default {
  name: 'BoardScreen',
  components: { KanbanColumn, TaskDetailModal, AddTaskModal, FilterModal, TagManagerModal },

  setup() {
    // ===== State =====
    const tasks       = ref(store.getTasks());
    const tags        = ref(store.getTags());
    const sortState   = ref(store.getSort());
    const filterState = ref(store.getFilter());

    const selectedTask    = ref(null);
    const addingForStatus = ref(null);  // 'todo' | 'ongoing' | 'done'
    const showFilter      = ref(false);
    const showTagManager  = ref(false);

    // スクロールインジケータ
    const activeColumn = ref(0);

    // 自動削除タイマー
    let sweepTimer = null;

    function sweep() {
      const deleted = store.sweepExpired();
      if (deleted > 0) tasks.value = store.getTasks();
    }

    onMounted(() => {
      sweep();
      sweepTimer = setInterval(sweep, 60_000);
      document.addEventListener('visibilitychange', onVisibilityChange);
    });

    onUnmounted(() => {
      clearInterval(sweepTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    });

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') sweep();
    }

    // ===== Computed =====
    const filterActive = computed(() => isFilterActive(filterState.value));

    const filteredTasks = computed(() =>
      filterTasks(tasks.value, filterState.value)
    );

    function columnTasks(status) {
      return sortTasks(
        filteredTasks.value.filter(t => t.status === status),
        sortState.value
      );
    }

    // ===== Sort =====
    const SORT_OPTIONS = [
      { value: 'priority:desc',   label: '優先度↑' },
      { value: 'priority:asc',    label: '優先度↓' },
      { value: 'dueAt:asc',       label: '期限順' },
      { value: 'createdAt:desc',  label: '作成日↑' },
    ];

    const sortKey = computed({
      get() { return `${sortState.value.field}:${sortState.value.direction}`; },
      set(val) {
        const [field, direction] = val.split(':');
        sortState.value = { field, direction };
        store.saveSort(sortState.value);
      },
    });

    // ===== Task operations =====
    function onTaskSelect(task) {
      selectedTask.value = task;
    }

    function onTaskUpdate(id, patch) {
      store.updateTask(id, patch);
      tasks.value = store.getTasks();
      // selectedTask を最新に更新
      if (selectedTask.value && selectedTask.value.id === id) {
        selectedTask.value = tasks.value.find(t => t.id === id) || null;
      }
    }

    function onTaskDelete(id) {
      store.deleteTask(id);
      tasks.value = store.getTasks();
      if (selectedTask.value && selectedTask.value.id === id) {
        selectedTask.value = null;
      }
    }

    function onTaskAdd(task) {
      store.addTask(task);
      tasks.value = store.getTasks();
      addingForStatus.value = null;
    }

    function openAddForm(status) {
      addingForStatus.value = status;
    }

    // ===== Filter =====
    function onFilterApply(newFilter) {
      filterState.value = newFilter;
      store.saveFilter(newFilter);
      showFilter.value = false;
    }

    // ===== Tags =====
    function onTagsChanged() {
      tags.value = store.getTags();
      tasks.value = store.getTasks(); // タグ削除後タスクも更新
    }

    // ===== Scroll indicator =====
    function onBoardScroll(e) {
      const el = e.target;
      const colWidth = el.scrollWidth / 3;
      activeColumn.value = Math.round(el.scrollLeft / colWidth);
    }

    return {
      tasks, tags, sortState, filterState,
      selectedTask, addingForStatus, showFilter, showTagManager,
      activeColumn,
      filterActive,
      columnTasks,
      SORT_OPTIONS, sortKey,
      onTaskSelect, onTaskUpdate, onTaskDelete, onTaskAdd,
      openAddForm,
      onFilterApply,
      onTagsChanged,
      onBoardScroll,
    };
  },

  template: `
    <div id="app-shell">
      <!-- Header -->
      <header class="app-header">
        <span class="app-header__title">ToDo Board</span>
        <div class="app-header__actions">
          <select class="sort-select" v-model="sortKey">
            <option v-for="opt in SORT_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>

          <button class="icon-btn" :class="{ 'icon-btn--active': showTagManager }" @click="showTagManager = true" title="タグ管理">
            <svg viewBox="0 0 24 24"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          </button>

          <button class="icon-btn" :class="{ 'icon-btn--active': filterActive }" @click="showFilter = true" title="フィルター">
            <svg viewBox="0 0 24 24"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            <span v-if="filterActive" class="icon-btn__badge"></span>
          </button>
        </div>
      </header>

      <!-- Board -->
      <div class="screen">
        <div class="kanban-board" @scroll.passive="onBoardScroll">
          <KanbanColumn
            v-for="status in ['todo', 'ongoing', 'done']"
            :key="status"
            :status="status"
            :tasks="columnTasks(status)"
            @select-task="onTaskSelect"
            @add-task="openAddForm"
            @status-change="(id, patch) => onTaskUpdate(id, patch)"
            @delete-task="onTaskDelete"
          />
        </div>

        <!-- Scroll indicator dots -->
        <div class="board-dots">
          <div v-for="i in 3" :key="i" class="board-dot" :class="{ 'board-dot--active': activeColumn === i - 1 }"></div>
        </div>
      </div>

      <!-- Task Detail Modal -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="selectedTask" class="modal-overlay" @click.self="selectedTask = null">
            <Transition name="slide-up">
              <TaskDetailModal
                v-if="selectedTask"
                :task="selectedTask"
                :tags="tags"
                @close="selectedTask = null"
                @update="onTaskUpdate"
                @delete="onTaskDelete"
              />
            </Transition>
          </div>
        </Transition>
      </Teleport>

      <!-- Add Task Modal -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="addingForStatus" class="modal-overlay" @click.self="addingForStatus = null">
            <Transition name="slide-up">
              <AddTaskModal
                v-if="addingForStatus"
                :initial-status="addingForStatus"
                :tags="tags"
                @close="addingForStatus = null"
                @add="onTaskAdd"
              />
            </Transition>
          </div>
        </Transition>
      </Teleport>

      <!-- Filter Modal -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="showFilter" class="modal-overlay" @click.self="showFilter = false">
            <Transition name="slide-up">
              <FilterModal
                v-if="showFilter"
                :filter="filterState"
                :tags="tags"
                @close="showFilter = false"
                @apply="onFilterApply"
              />
            </Transition>
          </div>
        </Transition>
      </Teleport>

      <!-- Tag Manager Modal -->
      <Teleport to="body">
        <Transition name="fade">
          <div v-if="showTagManager" class="modal-overlay" @click.self="showTagManager = false">
            <Transition name="slide-up">
              <TagManagerModal
                v-if="showTagManager"
                :tags="tags"
                @close="showTagManager = false"
                @changed="onTagsChanged"
              />
            </Transition>
          </div>
        </Transition>
      </Teleport>
    </div>
  `,
};
