import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { authHeaders, validateImageFile } from '../utils/playground';
import { fireConfetti } from '../utils/confetti';

export const usePlaygroundComposer = ({ onCreated = () => {} } = {}) => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const posting = ref(false);
  const composerError = ref('');
  const composer = reactive({
    postType: 'text',
    text: '',
    stylePreset: 'ocean',
    textStyle: 'classic',
    textAlign: 'center',
    visibility: 'public',
    imageFile: null,
    imagePreviewUrl: '',
  });

  const canSubmitPost = computed(() => {
    if (composer.postType === 'image') return Boolean(composer.imageFile);
    return composer.text.trim().length > 0;
  });

  const switchMode = (modeId) => {
    composer.postType = modeId;
    composerError.value = '';
  };

  const clearSelectedImage = () => {
    if (composer.imagePreviewUrl) {
      URL.revokeObjectURL(composer.imagePreviewUrl);
    }
    composer.imageFile = null;
    composer.imagePreviewUrl = '';
  };

  const handleImageSelected = (file) => {
    if (!file) return;
    const error = validateImageFile(file, 'gambar');
    if (error) {
      toast.showToast(error);
      return;
    }
    clearSelectedImage();
    composer.imageFile = file;
    composer.imagePreviewUrl = URL.createObjectURL(file);
  };

  const uploadSelectedImage = async () => {
    const fd = new FormData();
    fd.append('visibility', composer.visibility);
    fd.append('file', composer.imageFile);
    const res = await fetch(`${API_BASE}/v1/playground/media/upload`, {
      method: 'POST',
      headers: authHeaders(auth.token),
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal upload gambar (HTTP ${res.status})`);
    }
    return data.file_id;
  };

  const submitPost = async () => {
    if (!auth.user || posting.value) return;
    posting.value = true;
    composerError.value = '';
    try {
      let mediaFileId = '';
      if (composer.postType === 'image') {
        mediaFileId = await uploadSelectedImage();
      }
      const res = await fetch(`${API_BASE}/v1/playground/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(auth.token),
        },
        body: JSON.stringify({
          post_type: composer.postType,
          content_text: composer.text.trim(),
          style_preset: composer.postType === 'styled_text' ? composer.stylePreset : '',
          text_style: composer.postType === 'styled_text' ? composer.textStyle : 'classic',
          text_align: composer.postType === 'styled_text' ? composer.textAlign : 'center',
          visibility: composer.visibility,
          media_file_id: mediaFileId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Gagal membuat postingan (HTTP ${res.status})`);
      }
      onCreated(data);
      composer.text = '';
      clearSelectedImage();
      fireConfetti();
      toast.showToast('Postingan berhasil diterbitkan!');
    } catch (err) {
      composerError.value = err.message || 'Gagal menerbitkan postingan.';
    } finally {
      posting.value = false;
    }
  };

  return {
    composer,
    posting,
    composerError,
    canSubmitPost,
    switchMode,
    clearSelectedImage,
    handleImageSelected,
    submitPost,
  };
};
