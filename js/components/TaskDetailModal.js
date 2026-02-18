import { priorityColor, nextStatus, prevStatus, STATUS_LABELS } from '../utils.js';

const { ref, computed, watch } = Vue;

export default {
  name: 'TaskDetailModal',

  props: {
    task: { type: Object, required: true },
    tags: { type: Array,  default: () => [] },
  },

  emits: ['close', 'update', 'delete'],

  setup(props, { emit }) {
    // deep copy で編集用ローカル状態を持つ
    const editing = ref(JSON.parse(JSON.stringify(props.task)));

    // task prop が変わったら再同期（BoardScreen側で更新された場合）
    watch(() => props.task, (newTask) => {
      editing.value = JSON.parse(JSON.stringify(newTask));
    });

    // 変更のたびに save
    function save() {
      emit('update', editing.value.id, {
        title:    editing.value.title,
        detail:   editing.value.detail,
        priority: editing.value.priority,
        tags:     [...editing.value.tags],
        dueAt:    editing.value.dueAt,
        locked:   editing.value.locked,
        status:   editing.value.status,
      });
    }

    const priorityColor_ = computed(() => priorityColor(editing.value.priority));
    const priorityPct    = computed(() => editing.value.priority + '%');
    const priorityLabel  = computed(() => {
      const v = editing.value.priority;
      if (v >= 67) return 'High';
      if (v >= 34) return 'Mid';
      return 'Low';
    });

    function toggleTag(tag) {
      const idx = editing.value.tags.indexOf(tag);
      if (idx === -1) editing.value.tags.push(tag);
      else editing.value.tags.splice(idx, 1);
      save();
    }

    function setStatus(status) {
      editing.value.status = status;
      save();
    }

    function toggleLock() {
      editing.value.locked = !editing.value.locked;
      save();
    }

    // 削除確認
    const confirmDelete = ref(false);
    function onDeleteTap() {
      if (!confirmDelete.value) {
        confirmDelete.value = true;
        setTimeout(() => { confirmDelete.value = false; }, 3000);
      } else {
        emit('delete', editing.value.id);
        emit('close');
      }
    }

    const STATUSES = ['todo', 'ongoing', 'done'];

    return {
      editing,
      save,
      priorityColor_,
      priorityPct,
      priorityLabel,
      toggleTag,
      setStatus,
      toggleLock,
      confirmDelete,
      onDeleteTap,
      STATUSES,
      STATUS_LABELS,
    };
  },

  template: `
    <div class="modal-sheet modal-sheet--full">
      <div class="modal-handle"></div>

      <div class="modal-header">
        <span class="modal-header__title">タスク詳細</span>
        <button class="modal-header__close" @click="$emit('close')">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="modal-body">

        <!-- Title -->
        <div class="form-group">
          <label class="form-label">タイトル</label>
          <input class="form-input" type="text" v-model="editing.title" @change="save" maxlength="100">
        </div>

        <!-- Detail -->
        <div class="form-group">
          <label class="form-label">詳細</label>
          <textarea class="form-input form-textarea" v-model="editing.detail" @change="save" rows="4"></textarea>
        </div>

        <!-- Status -->
        <div class="form-group detail-section">
          <label class="form-label">ステータス</label>
          <div class="status-pills">
            <button
              v-for="s in STATUSES"
              :key="s"
              class="status-pill"
              :class="editing.status === s ? 'status-pill--active-' + s : ''"
              @click="setStatus(s)"
            >{{ STATUS_LABELS[s] }}</button>
          </div>
        </div>

        <!-- Priority -->
        <div class="form-group detail-section">
          <label class="form-label">優先度</label>
          <div class="priority-slider-wrapper">
            <div class="priority-value-display">
              <span class="priority-value-badge" :style="{ background: priorityColor_ }">
                {{ priorityLabel }} {{ editing.priority }}
              </span>
            </div>
            <input
              type="range" min="0" max="100"
              :value="editing.priority"
              @input="editing.priority = +$event.target.value"
              @change="save"
              :style="{ '--priority-color': priorityColor_, '--priority-pct': priorityPct }"
            >
            <div class="priority-slider-labels">
              <span>0 (低)</span>
              <span>(高) 100</span>
            </div>
          </div>
        </div>

        <!-- Due date -->
        <div class="form-group detail-section">
          <label class="form-label">期限</label>
          <input class="form-input" type="datetime-local" v-model="editing.dueAt" @change="save">
        </div>

        <!-- Tags -->
        <div class="form-group detail-section">
          <label class="form-label">タグ</label>
          <div v-if="tags.length > 0" class="tag-chips-grid">
            <button
              v-for="tag in tags"
              :key="tag"
              class="tag-toggle-chip"
              :class="{ 'tag-toggle-chip--active': editing.tags.includes(tag) }"
              type="button"
              @click="toggleTag(tag)"
            >{{ tag }}</button>
          </div>
          <p v-else style="font-size:13px;color:var(--color-text-muted)">タグなし</p>
        </div>

        <!-- Lock toggle -->
        <div class="detail-section">
          <div class="lock-toggle-row">
            <span class="lock-toggle-label">
              <svg viewBox="0 0 24 24">
                <rect v-if="editing.locked" x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path v-if="editing.locked" d="M7 11V7a5 5 0 0 1 10 0v4"/>
                <rect v-else x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path v-else d="M7 11V7a5 5 0 0 1 9.9-1"/>
              </svg>
              {{ editing.locked ? 'ロック中（削除・自動削除を防護）' : 'ロック解除' }}
            </span>
            <label class="toggle-switch">
              <input type="checkbox" :checked="editing.locked" @change="toggleLock">
              <span class="toggle-track"></span>
            </label>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button
          class="btn"
          :class="confirmDelete ? 'btn-danger' : 'btn-secondary'"
          :style="editing.locked ? 'opacity:0.35;pointer-events:none' : ''"
          @click="onDeleteTap"
        >
          <svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">
            <polyline v-if="!confirmDelete" points="3 6 5 6 21 6"/><path v-if="!confirmDelete" d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path v-if="!confirmDelete" d="M10 11v6"/><path v-if="!confirmDelete" d="M14 11v6"/><path v-if="!confirmDelete" d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            <polyline v-if="confirmDelete" points="20 6 9 17 4 12"/>
          </svg>
          {{ confirmDelete ? '本当に削除？' : '削除' }}
        </button>
        <button class="btn btn-primary" @click="$emit('close')">閉じる</button>
      </div>
    </div>
  `,
};
