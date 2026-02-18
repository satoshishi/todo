import { store } from '../store.js';

const { ref } = window.Vue;

export default {
  name: 'TagManagerModal',

  props: {
    tags: { type: Array, default: () => [] },
  },

  emits: ['close', 'changed'],

  setup(props, { emit }) {
    const newTagName = ref('');
    const error      = ref('');

    function addTag() {
      const name = newTagName.value.trim();
      if (!name) return;
      const ok = store.addTag(name);
      if (!ok) {
        error.value = '同じ名前のタグが既にあります';
        setTimeout(() => { error.value = ''; }, 2000);
        return;
      }
      newTagName.value = '';
      emit('changed');
    }

    function deleteTag(name) {
      store.deleteTag(name);
      emit('changed');
    }

    function onKeydown(e) {
      if (e.key === 'Enter') addTag();
    }

    return { newTagName, error, addTag, deleteTag, onKeydown };
  },

  template: `
    <div class="modal-sheet">
      <div class="modal-handle"></div>

      <div class="modal-header">
        <span class="modal-header__title">タグ管理</span>
        <button class="modal-header__close" @click="$emit('close')">
          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="modal-body">
        <!-- Add new tag -->
        <div class="form-group">
          <label class="form-label">新しいタグを追加</label>
          <div class="tag-add-row">
            <input
              class="form-input"
              type="text"
              v-model="newTagName"
              placeholder="タグ名"
              maxlength="30"
              @keydown="onKeydown"
            >
            <button class="btn btn-primary" @click="addTag" :disabled="!newTagName.trim()">追加</button>
          </div>
          <p v-if="error" style="font-size:13px;color:var(--color-danger);margin-top:4px;">{{ error }}</p>
        </div>

        <!-- Tag list -->
        <div class="form-group">
          <label class="form-label">現在のタグ ({{ tags.length }})</label>
          <div v-if="tags.length > 0" class="tag-manager-list">
            <div v-for="tag in tags" :key="tag" class="tag-manager-item">
              <span class="tag-chip" style="font-size:13px;">{{ tag }}</span>
              <span class="tag-manager-item__name"></span>
              <button class="tag-manager-item__delete" @click="deleteTag(tag)" title="削除">
                <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>
          <p v-else style="font-size:13px;color:var(--color-text-muted);">タグがまだありません。</p>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-primary" @click="$emit('close')">閉じる</button>
      </div>
    </div>
  `,
};
