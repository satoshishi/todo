import { generateId, priorityColor } from '../utils.js';

const { ref, computed } = window.Vue;

export default {
  name: 'AddTaskModal',

  props: {
    initialStatus: { type: String, default: 'todo' },
    tags:          { type: Array,  default: () => [] },
  },

  emits: ['close', 'add'],

  setup(props, { emit }) {
    const title    = ref('');
    const detail   = ref('');
    const priority = ref(50);
    const dueAt    = ref('');
    const selTags  = ref([]);

    const canSubmit = computed(() => title.value.trim().length > 0);

    const priorityPct   = computed(() => priority.value + '%');
    const priorityColor_ = computed(() => priorityColor(priority.value));
    const priorityLabel = computed(() => {
      const v = priority.value;
      if (v >= 67) return 'High';
      if (v >= 34) return 'Mid';
      return 'Low';
    });

    function toggleTag(tag) {
      const idx = selTags.value.indexOf(tag);
      if (idx === -1) selTags.value.push(tag);
      else selTags.value.splice(idx, 1);
    }

    function submit() {
      if (!canSubmit.value) return;
      const now = new Date().toISOString();
      const task = {
        id:        generateId(),
        title:     title.value.trim(),
        detail:    detail.value.trim(),
        status:    props.initialStatus,
        priority:  priority.value,
        tags:      [...selTags.value],
        dueAt:     dueAt.value ? dueAt.value : null,
        locked:    false,
        createdAt: now,
        updatedAt: now,
      };
      emit('add', task);
    }

    return {
      title, detail, priority, dueAt, selTags,
      canSubmit, priorityPct, priorityColor_, priorityLabel,
      toggleTag, submit,
    };
  },

  template: `
    <div class="modal-sheet">
      <div class="modal-handle"></div>

      <div class="modal-header">
        <span class="modal-header__title">タスクを追加</span>
        <button class="modal-header__close" @click="$emit('close')">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="modal-body">
        <!-- Title -->
        <div class="form-group">
          <label class="form-label">タイトル *</label>
          <input class="form-input" type="text" v-model="title" placeholder="タスク名を入力" maxlength="100" autofocus>
        </div>

        <!-- Detail -->
        <div class="form-group">
          <label class="form-label">詳細</label>
          <textarea class="form-input form-textarea" v-model="detail" placeholder="詳細メモ（任意）" rows="3"></textarea>
        </div>

        <!-- Priority -->
        <div class="form-group">
          <label class="form-label">優先度</label>
          <div class="priority-slider-wrapper">
            <div class="priority-value-display">
              <span class="priority-value-badge" :style="{ background: priorityColor_ }">
                {{ priorityLabel }} {{ priority }}
              </span>
            </div>
            <input
              type="range" min="0" max="100"
              :value="priority"
              @input="priority = +$event.target.value"
              :style="{ '--priority-color': priorityColor_, '--priority-pct': priorityPct }"
            >
            <div class="priority-slider-labels">
              <span>0 (低)</span>
              <span>(高) 100</span>
            </div>
          </div>
        </div>

        <!-- Due date -->
        <div class="form-group">
          <label class="form-label">期限（任意）</label>
          <input class="form-input" type="datetime-local" v-model="dueAt">
        </div>

        <!-- Tags -->
        <div class="form-group" v-if="tags.length > 0">
          <label class="form-label">タグ</label>
          <div class="tag-chips-grid">
            <button
              v-for="tag in tags"
              :key="tag"
              class="tag-toggle-chip"
              :class="{ 'tag-toggle-chip--active': selTags.includes(tag) }"
              type="button"
              @click="toggleTag(tag)"
            >{{ tag }}</button>
          </div>
        </div>
        <div v-else class="form-group">
          <p style="font-size:13px;color:var(--color-text-muted)">タグを使うには、ヘッダーのタグ管理から追加してください。</p>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">キャンセル</button>
        <button class="btn btn-primary" :disabled="!canSubmit" @click="submit">追加する</button>
      </div>
    </div>
  `,
};
