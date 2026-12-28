(() => {
  'use strict';

  const STORAGE_KEY = 'meine_lieblingsgerichte_recipes_v1';
  const SEEDED_KEY = 'meine_lieblingsgerichte_seeded_v1';

  // Exact 7 color themes extracted directly from Meine Lieblingsgerichte.pdf + salad green
  const COLOR_THEMES = [
    { id: 'orange', name: 'Aprikose',  main: '#f4a261', dark: '#e76f51', border: '#f7d6b8' },
    { id: 'red',    name: 'Tomate',    main: '#e63946', dark: '#b52430', border: '#f5c6ca' },
    { id: 'teal',   name: 'Brokkoli',  main: '#2a9d8f', dark: '#1f756a', border: '#bce0dc' },
    { id: 'purple', name: 'Aubergine', main: '#7b2cbf', dark: '#5a189a', border: '#dec7f0' },
    { id: 'gold',   name: 'Gold',      main: '#e9c46a', dark: '#c99e36', border: '#f5e5b8' },
    { id: 'brown',  name: 'Ofenbraun', main: '#c06c3b', dark: '#934e26', border: '#ebd1c2' },
    { id: 'salmon', name: 'Lachs',     main: '#f28482', dark: '#d65a58', border: '#f9d1d0' },
    { id: 'green',  name: 'Salatgrün', main: '#52b788', dark: '#2d6a4f', border: '#c7ead9' },
  ];

  const QUICK_EMOJIS = [
    '🍝', '🍕', '🥗', '🍲', '🍛', '🍜', '🍚', '🥔',
    '🥦', '🍅', '🍆', '🥒', '🧅', '🧄', '🧀', '🐟',
    '🍗', '🥩', '🍋', '🌿', '🫒', '🔥', '🧂', '🌶️',
    '🥑', '🍄', '🥚', '🥖', '💛', '💚', '💜', '✨',
  ];

  // Exact 7 initial recipes from Meine Lieblingsgerichte.pdf
  const DEFAULT_RECIPES = [
    {
      id: 'default-1',
      title: 'Nudeln cacio e Pepe',
      subtitle: '(auch ohne Pepe möglich)',
      emojis: '🍝 🧀 🧂',
      themeId: 'orange',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-2',
      title: 'Tomatensauce',
      subtitle: '(mit Aubergine in Ofen)',
      emojis: '🍅 🍆 🔥',
      themeId: 'red',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-3',
      title: 'Brokkoli - Pecorino soße',
      subtitle: '',
      emojis: '🥦 🧀 💚',
      themeId: 'teal',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-4',
      title: 'Zucchini Aubergine soße.',
      subtitle: '',
      emojis: '🥒 🍆 💜',
      themeId: 'purple',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-5',
      title: 'Nudeln Alio e Olio',
      subtitle: '',
      emojis: '🍝 🧄 🫒',
      themeId: 'gold',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-6',
      title: 'Kartoffelecken im Ofen',
      subtitle: '(mit Knoblauch, Zwiebeln & Rosmarin)',
      emojis: '🥔 🧄 🧅 🌿',
      themeId: 'brown',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-7',
      title: 'Lachs im Ofen',
      subtitle: '(mit Knoblauch, Zitronenscheiben & Olivenöl)',
      emojis: '🐟 🧄 🍋 🫒',
      themeId: 'salmon',
      instructions: '',
      videos: [],
    },
    {
      id: 'default-8',
      title: 'Nudelsalat',
      subtitle: '(mit Blattsalat, Feta, Eier, Gurke, Zucchini, Pilze etc.)',
      emojis: '🥗 🧀 🥚 🍄',
      themeId: 'green',
      instructions: '',
      videos: [],
    },
  ];

  // State
  let recipes = loadRecipes();
  let activeRecipeId = null;
  let editingRecipeId = null;
  let selectedThemeId = 'orange';
  let autosaveTimer = null;
  let toastTimer = null;

  // DOM References
  const recipeListEl = document.getElementById('recipeList');
  const openAddModalBtn = document.getElementById('openAddModalBtn');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFileInput = document.getElementById('importFileInput');

  // Detail Modal DOM
  const detailModal = document.getElementById('detailModal');
  const detailHeader = document.getElementById('detailHeader');
  const detailNumber = document.getElementById('detailNumber');
  const detailTitle = document.getElementById('detailTitle');
  const detailSubtitle = document.getElementById('detailSubtitle');
  const detailEmojis = document.getElementById('detailEmojis');
  const closeDetailBtn = document.getElementById('closeDetailBtn');
  const detailInstructions = document.getElementById('detailInstructions');
  const autosaveStatus = document.getElementById('autosaveStatus');
  const videoCount = document.getElementById('videoCount');
  const detailVideoList = document.getElementById('detailVideoList');
  const addVideoForm = document.getElementById('addVideoForm');
  const videoUrlInput = document.getElementById('videoUrlInput');
  const videoLabelInput = document.getElementById('videoLabelInput');
  const moveUpBtn = document.getElementById('moveUpBtn');
  const moveDownBtn = document.getElementById('moveDownBtn');
  const editRecipeBtn = document.getElementById('editRecipeBtn');
  const deleteRecipeBtn = document.getElementById('deleteRecipeBtn');
  const deleteConfirmBox = document.getElementById('deleteConfirmBox');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  // Editor Modal DOM
  const editorModal = document.getElementById('editorModal');
  const editorModalTitle = document.getElementById('editorModalTitle');
  const closeEditorBtn = document.getElementById('closeEditorBtn');
  const cancelEditorBtn = document.getElementById('cancelEditorBtn');
  const recipeForm = document.getElementById('recipeForm');
  const recipeTitleInput = document.getElementById('recipeTitleInput');
  const titleError = document.getElementById('titleError');
  const recipeSubtitleInput = document.getElementById('recipeSubtitleInput');
  const recipeEmojisInput = document.getElementById('recipeEmojisInput');
  const emojiPicker = document.getElementById('emojiPicker');
  const colorPicker = document.getElementById('colorPicker');
  const editorInstructionsGroup = document.getElementById('editorInstructionsGroup');
  const recipeInstructionsInput = document.getElementById('recipeInstructionsInput');
  const editorVideoGroup = document.getElementById('editorVideoGroup');
  const recipeVideoUrlInput = document.getElementById('recipeVideoUrlInput');
  const recipeVideoLabelInput = document.getElementById('recipeVideoLabelInput');
  const saveRecipeBtn = document.getElementById('saveRecipeBtn');

  const toastEl = document.getElementById('toast');

  // =========================================================================
  // Persistence (localStorage)
  // =========================================================================
  function cloneDefaults() {
    return DEFAULT_RECIPES.map((r) => ({ ...r, videos: [] }));
  }

  function sanitizeRecipe(raw, idx) {
    const theme = getTheme(raw && raw.themeId) || COLOR_THEMES[idx % COLOR_THEMES.length];
    const videos = Array.isArray(raw && raw.videos)
      ? raw.videos
          .filter((v) => v && typeof v.url === 'string' && v.url.trim())
          .map((v) => ({
            id: typeof v.id === 'string' ? v.id : makeId('vid'),
            url: normalizeUrl(v.url),
            label: typeof v.label === 'string' ? v.label.trim() : '',
          }))
      : [];

    return {
      id: typeof (raw && raw.id) === 'string' ? raw.id : makeId('rec'),
      title: typeof (raw && raw.title) === 'string' ? raw.title.trim() : 'Unbenanntes Gericht',
      subtitle: typeof (raw && raw.subtitle) === 'string' ? raw.subtitle.trim() : '',
      emojis: typeof (raw && raw.emojis) === 'string' ? raw.emojis.trim() : '',
      themeId: theme.id,
      instructions: typeof (raw && raw.instructions) === 'string' ? raw.instructions : '',
      videos,
    };
  }

  function loadRecipes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const seededRaw = localStorage.getItem(SEEDED_KEY);
      const seededIds = new Set(
        seededRaw
          ? JSON.parse(seededRaw)
          : ['default-1', 'default-2', 'default-3', 'default-4', 'default-5', 'default-6', 'default-7']
      );

      if (!saved) {
        const defaults = cloneDefaults();
        DEFAULT_RECIPES.forEach((r) => seededIds.add(r.id));
        localStorage.setItem(SEEDED_KEY, JSON.stringify(Array.from(seededIds)));
        return defaults;
      }

      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return cloneDefaults();
      const list = parsed.map(sanitizeRecipe);

      // Append newly added default recipes once for existing users without overwriting their data
      let changed = false;
      const existingIds = new Set(list.map((r) => r.id));
      DEFAULT_RECIPES.forEach((def) => {
        if (!seededIds.has(def.id)) {
          seededIds.add(def.id);
          if (!existingIds.has(def.id)) {
            list.push({ ...def, videos: [] });
            changed = true;
          }
        }
      });

      localStorage.setItem(SEEDED_KEY, JSON.stringify(Array.from(seededIds)));
      if (changed) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      return list;
    } catch {
      return cloneDefaults();
    }
  }

  function saveRecipes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
      return true;
    } catch {
      showToast('Speicher voll – bitte Backup exportieren');
      return false;
    }
  }

  function getTheme(themeId) {
    return COLOR_THEMES.find((t) => t.id === themeId) || COLOR_THEMES[0];
  }

  function makeId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function isValidHttpUrl(str) {
    try {
      const url = new URL(str);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function getYouTubeId(urlStr) {
    try {
      const u = new URL(urlStr);
      const host = u.hostname.replace(/^www\./, '').toLowerCase();
      if (host === 'youtu.be') {
        return u.pathname.slice(1).split('/')[0] || null;
      }
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') return u.searchParams.get('v');
        const match = u.pathname.match(/^\/(shorts|embed|live)\/([^/?#]+)/);
        if (match) return match[2];
      }
    } catch {
      return null;
    }
    return null;
  }

  function getVideoPlatform(urlStr) {
    try {
      const host = new URL(urlStr).hostname.replace(/^www\./, '').toLowerCase();
      if (host.includes('youtube') || host === 'youtu.be') return { name: 'YouTube', icon: '▶️' };
      if (host.includes('tiktok')) return { name: 'TikTok', icon: '🎵' };
      if (host.includes('instagram')) return { name: 'Instagram', icon: '📸' };
      if (host.includes('pinterest')) return { name: 'Pinterest', icon: '📌' };
      if (host.includes('chefkoch')) return { name: 'Chefkoch', icon: '👩‍🍳' };
      return { name: host, icon: '🔗' };
    } catch {
      return { name: 'Video-Link', icon: '🔗' };
    }
  }

  function splitEmojis(emojiStr) {
    const trimmed = (emojiStr || '').trim();
    if (!trimmed) return [];
    // Split on whitespace if spaces exist; otherwise segment graphemes cleanly
    if (/\s/.test(trimmed)) {
      return trimmed.split(/\s+/).filter(Boolean);
    }
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      const seg = new Intl.Segmenter('de', { granularity: 'grapheme' });
      return Array.from(seg.segment(trimmed), (s) => s.segment).filter((s) => s.trim());
    }
    return Array.from(trimmed);
  }

  // =========================================================================
  // Rendering the Main Recipe List (PDF-Faithful)
  // =========================================================================
  function renderRecipeList() {
    recipeListEl.innerHTML = '';

    recipes.forEach((recipe, index) => {
      const theme = getTheme(recipe.themeId);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'recipe-card' + (recipe.subtitle ? ' has-subtitle' : '');
      card.style.setProperty('--card-main', theme.main);
      card.style.setProperty('--card-dark', theme.dark);
      card.style.setProperty('--card-border', theme.border);
      card.dataset.id = recipe.id;

      // Left number badge
      const badge = document.createElement('div');
      badge.className = 'recipe-badge';
      badge.textContent = String(index + 1);

      // Middle text area
      const content = document.createElement('div');
      content.className = 'recipe-content';

      const title = document.createElement('div');
      title.className = 'recipe-title';
      title.textContent = recipe.title;
      content.appendChild(title);

      if (recipe.subtitle) {
        const sub = document.createElement('div');
        sub.className = 'recipe-subtitle';
        sub.textContent = recipe.subtitle;
        content.appendChild(sub);
      }

      // Subtle badges ONLY when user actually added instructions or video links
      const hasInstructions = recipe.instructions.trim().length > 0;
      const videoTotal = recipe.videos.length;
      if (hasInstructions || videoTotal > 0) {
        const meta = document.createElement('div');
        meta.className = 'recipe-meta-pills';

        if (hasInstructions) {
          const pill = document.createElement('span');
          pill.className = 'meta-pill';
          pill.textContent = '📝 Anleitung';
          meta.appendChild(pill);
        }
        if (videoTotal > 0) {
          const pill = document.createElement('span');
          pill.className = 'meta-pill';
          pill.textContent = videoTotal === 1 ? '🎬 1 Video' : `🎬 ${videoTotal} Videos`;
          meta.appendChild(pill);
        }
        content.appendChild(meta);
      }

      // Right emoji area
      const emojiBox = document.createElement('div');
      emojiBox.className = 'recipe-emojis';
      emojiBox.setAttribute('aria-hidden', 'true');
      const emojis = splitEmojis(recipe.emojis);
      if (emojis.length > 0) {
        emojis.forEach((em) => {
          const span = document.createElement('span');
          span.textContent = em;
          emojiBox.appendChild(span);
        });
      } else {
        const span = document.createElement('span');
        span.textContent = '🍽️';
        emojiBox.appendChild(span);
      }

      card.append(badge, content, emojiBox);
      card.addEventListener('click', () => openDetailModal(recipe.id));
      recipeListEl.appendChild(card);
    });
  }

  // =========================================================================
  // Detail Modal (Instructions Auto-Save + Video Links)
  // =========================================================================
  function openDetailModal(recipeId) {
    const index = recipes.findIndex((r) => r.id === recipeId);
    if (index === -1) return;

    activeRecipeId = recipeId;
    const recipe = recipes[index];
    const theme = getTheme(recipe.themeId);

    detailModal.style.setProperty('--modal-main', theme.main);
    detailModal.style.setProperty('--modal-dark', theme.dark);
    detailHeader.style.backgroundColor = theme.main;
    detailHeader.style.borderTopColor = theme.dark;

    detailNumber.textContent = String(index + 1);
    detailTitle.textContent = recipe.title;
    detailSubtitle.textContent = recipe.subtitle;
    detailEmojis.textContent = recipe.emojis;
    detailInstructions.value = recipe.instructions;

    autosaveStatus.textContent = 'Lokal gespeichert ✓';
    autosaveStatus.classList.remove('saving');

    moveUpBtn.disabled = index === 0;
    moveDownBtn.disabled = index === recipes.length - 1;
    deleteConfirmBox.hidden = true;

    renderDetailVideos(recipe);

    videoUrlInput.value = '';
    videoLabelInput.value = '';

    openModal(detailModal);
  }

  function renderDetailVideos(recipe) {
    detailVideoList.innerHTML = '';
    const count = recipe.videos.length;
    videoCount.textContent = count > 0 ? `${count} ${count === 1 ? 'Link' : 'Links'}` : '';

    if (count === 0) {
      const empty = document.createElement('p');
      empty.className = 'video-empty';
      empty.textContent = 'Noch keine Video-Links hinzugefügt.';
      detailVideoList.appendChild(empty);
      return;
    }

    recipe.videos.forEach((video) => {
      const platform = getVideoPlatform(video.url);
      const ytId = getYouTubeId(video.url);

      const item = document.createElement('div');
      item.className = 'video-item';

      const row = document.createElement('div');
      row.className = 'video-item-row';

      if (ytId) {
        const thumb = document.createElement('img');
        thumb.className = 'video-thumb';
        thumb.src = `https://img.youtube.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`;
        thumb.alt = video.label || 'YouTube Video Vorschau';
        thumb.loading = 'lazy';
        row.appendChild(thumb);
      } else {
        const icon = document.createElement('div');
        icon.className = 'video-platform-icon';
        icon.textContent = platform.icon;
        icon.setAttribute('aria-hidden', 'true');
        row.appendChild(icon);
      }

      const link = document.createElement('a');
      link.className = 'video-info';
      link.href = video.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      const labelEl = document.createElement('span');
      labelEl.className = 'video-label';
      labelEl.textContent = video.label || `${platform.name} Video öffnen`;

      const urlEl = document.createElement('span');
      urlEl.className = 'video-url';
      urlEl.textContent = video.url.replace(/^https?:\/\/(www\.)?/, '');

      link.append(labelEl, urlEl);
      row.appendChild(link);

      const actions = document.createElement('div');
      actions.className = 'video-item-actions';

      if (ytId) {
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'video-action-btn';
        playBtn.textContent = '▶';
        playBtn.title = 'Video hier abspielen';
        playBtn.addEventListener('click', () => {
          const existing = item.querySelector('.video-embed-wrap');
          if (existing) {
            existing.remove();
            playBtn.textContent = '▶';
            return;
          }
          const wrap = document.createElement('div');
          wrap.className = 'video-embed-wrap';
          const iframe = document.createElement('iframe');
          iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?rel=0`;
          iframe.title = video.label || 'YouTube Video';
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
          iframe.allowFullscreen = true;
          wrap.appendChild(iframe);
          item.appendChild(wrap);
          playBtn.textContent = '▲';
        });
        actions.appendChild(playBtn);
      }

      const openLink = document.createElement('a');
      openLink.className = 'video-action-btn';
      openLink.href = video.url;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.textContent = 'Öffnen';
      actions.appendChild(openLink);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'video-delete-btn';
      delBtn.textContent = '✕';
      delBtn.setAttribute('aria-label', 'Video-Link entfernen');
      delBtn.addEventListener('click', () => removeVideoFromActive(video.id));
      actions.appendChild(delBtn);

      row.appendChild(actions);
      item.appendChild(row);
      detailVideoList.appendChild(item);
    });
  }

  function persistActiveInstructions(immediate = false) {
    if (!activeRecipeId) return;
    const recipe = recipes.find((r) => r.id === activeRecipeId);
    if (!recipe) return;

    const doSave = () => {
      recipe.instructions = detailInstructions.value;
      if (saveRecipes()) {
        autosaveStatus.textContent = 'Lokal gespeichert ✓';
        autosaveStatus.classList.remove('saving');
        renderRecipeList();
      }
    };

    clearTimeout(autosaveTimer);
    if (immediate) {
      doSave();
    } else {
      autosaveStatus.textContent = 'Speichert …';
      autosaveStatus.classList.add('saving');
      autosaveTimer = setTimeout(doSave, 260);
    }
  }

  function removeVideoFromActive(videoId) {
    const recipe = recipes.find((r) => r.id === activeRecipeId);
    if (!recipe) return;
    recipe.videos = recipe.videos.filter((v) => v.id !== videoId);
    saveRecipes();
    renderDetailVideos(recipe);
    renderRecipeList();
    showToast('Video-Link entfernt');
  }

  // =========================================================================
  // Add / Edit Recipe Modal
  // =========================================================================
  function buildPickers() {
    emojiPicker.innerHTML = '';
    QUICK_EMOJIS.forEach((em) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'emoji-chip';
      btn.textContent = em;
      btn.addEventListener('click', () => {
        const current = recipeEmojisInput.value.trim();
        recipeEmojisInput.value = current ? `${current} ${em}` : em;
        recipeEmojisInput.focus();
      });
      emojiPicker.appendChild(btn);
    });

    colorPicker.innerHTML = '';
    COLOR_THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-swatch';
      btn.style.backgroundColor = theme.main;
      btn.style.borderLeftColor = theme.dark;
      btn.dataset.themeId = theme.id;
      btn.title = theme.name;
      btn.setAttribute('aria-label', `Farbe ${theme.name}`);
      btn.addEventListener('click', () => selectColorTheme(theme.id));
      colorPicker.appendChild(btn);
    });
  }

  function selectColorTheme(themeId) {
    selectedThemeId = themeId;
    colorPicker.querySelectorAll('.color-swatch').forEach((el) => {
      const active = el.dataset.themeId === themeId;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-checked', String(active));
    });
  }

  function openAddModal() {
    editingRecipeId = null;
    editorModalTitle.textContent = 'Neues Rezept';
    saveRecipeBtn.textContent = 'Rezept speichern';

    recipeTitleInput.value = '';
    recipeSubtitleInput.value = '';
    recipeEmojisInput.value = '';
    recipeInstructionsInput.value = '';
    recipeVideoUrlInput.value = '';
    recipeVideoLabelInput.value = '';
    titleError.hidden = true;

    editorInstructionsGroup.hidden = false;
    editorVideoGroup.hidden = false;

    const nextTheme = COLOR_THEMES[recipes.length % COLOR_THEMES.length];
    selectColorTheme(nextTheme.id);

    openModal(editorModal);
    setTimeout(() => recipeTitleInput.focus(), 120);
  }

  function openEditModal(recipeId) {
    const recipe = recipes.find((r) => r.id === recipeId);
    if (!recipe) return;

    editingRecipeId = recipeId;
    editorModalTitle.textContent = 'Gericht bearbeiten';
    saveRecipeBtn.textContent = 'Änderungen speichern';

    recipeTitleInput.value = recipe.title;
    recipeSubtitleInput.value = recipe.subtitle;
    recipeEmojisInput.value = recipe.emojis;
    titleError.hidden = true;

    // Instructions and video links are edited directly in the detail view
    editorInstructionsGroup.hidden = true;
    editorVideoGroup.hidden = true;

    selectColorTheme(recipe.themeId);

    closeModal(detailModal);
    openModal(editorModal);
    setTimeout(() => recipeTitleInput.focus(), 120);
  }

  // =========================================================================
  // Modal Helpers & Toast
  // =========================================================================
  function openModal(el) {
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModal(el) {
    if (el === detailModal) {
      persistActiveInstructions(true);
    }
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!detailModal.classList.contains('is-open') && !editorModal.classList.contains('is-open')) {
      document.body.classList.remove('modal-open');
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  openAddModalBtn.addEventListener('click', openAddModal);

  closeDetailBtn.addEventListener('click', () => closeModal(detailModal));
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeModal(detailModal);
  });

  closeEditorBtn.addEventListener('click', () => closeModal(editorModal));
  cancelEditorBtn.addEventListener('click', () => {
    const returnToId = editingRecipeId;
    closeModal(editorModal);
    if (returnToId) openDetailModal(returnToId);
  });
  editorModal.addEventListener('click', (e) => {
    if (e.target === editorModal) closeModal(editorModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (editorModal.classList.contains('is-open')) closeModal(editorModal);
      else if (detailModal.classList.contains('is-open')) closeModal(detailModal);
    }
  });

  // Auto-save instructions on every keystroke and blur
  detailInstructions.addEventListener('input', () => persistActiveInstructions(false));
  detailInstructions.addEventListener('blur', () => persistActiveInstructions(true));

  // Add video link inside detail view
  addVideoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const recipe = recipes.find((r) => r.id === activeRecipeId);
    if (!recipe) return;

    const normalized = normalizeUrl(videoUrlInput.value);
    if (!normalized || !isValidHttpUrl(normalized)) {
      showToast('Bitte einen gültigen Video-Link eingeben');
      videoUrlInput.focus();
      return;
    }

    recipe.videos.push({
      id: makeId('vid'),
      url: normalized,
      label: videoLabelInput.value.trim(),
    });
    saveRecipes();
    renderDetailVideos(recipe);
    renderRecipeList();

    videoUrlInput.value = '';
    videoLabelInput.value = '';
    showToast('Video-Link lokal gespeichert ✓');
  });

  // Reorder recipe
  moveUpBtn.addEventListener('click', () => {
    const idx = recipes.findIndex((r) => r.id === activeRecipeId);
    if (idx <= 0) return;
    [recipes[idx - 1], recipes[idx]] = [recipes[idx], recipes[idx - 1]];
    saveRecipes();
    renderRecipeList();
    openDetailModal(activeRecipeId);
  });

  moveDownBtn.addEventListener('click', () => {
    const idx = recipes.findIndex((r) => r.id === activeRecipeId);
    if (idx === -1 || idx >= recipes.length - 1) return;
    [recipes[idx], recipes[idx + 1]] = [recipes[idx + 1], recipes[idx]];
    saveRecipes();
    renderRecipeList();
    openDetailModal(activeRecipeId);
  });

  // Edit & Delete
  editRecipeBtn.addEventListener('click', () => {
    if (activeRecipeId) openEditModal(activeRecipeId);
  });

  deleteRecipeBtn.addEventListener('click', () => {
    deleteConfirmBox.hidden = false;
  });

  cancelDeleteBtn.addEventListener('click', () => {
    deleteConfirmBox.hidden = true;
  });

  confirmDeleteBtn.addEventListener('click', () => {
    if (!activeRecipeId) return;
    recipes = recipes.filter((r) => r.id !== activeRecipeId);
    activeRecipeId = null;
    saveRecipes();
    renderRecipeList();
    closeModal(detailModal);
    showToast('Gericht gelöscht');
  });

  // Save new or edited recipe
  recipeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = recipeTitleInput.value.trim();
    if (!title) {
      titleError.hidden = false;
      recipeTitleInput.focus();
      return;
    }
    titleError.hidden = true;

    const subtitle = recipeSubtitleInput.value.trim();
    const emojis = recipeEmojisInput.value.trim();

    if (editingRecipeId) {
      const recipe = recipes.find((r) => r.id === editingRecipeId);
      if (recipe) {
        recipe.title = title;
        recipe.subtitle = subtitle;
        recipe.emojis = emojis;
        recipe.themeId = selectedThemeId;
        saveRecipes();
        renderRecipeList();
        const savedId = recipe.id;
        editingRecipeId = null;
        closeModal(editorModal);
        openDetailModal(savedId);
        showToast('Änderungen lokal gespeichert ✓');
      }
      return;
    }

    const videos = [];
    const rawVideoUrl = recipeVideoUrlInput.value.trim();
    if (rawVideoUrl) {
      const normalized = normalizeUrl(rawVideoUrl);
      if (isValidHttpUrl(normalized)) {
        videos.push({
          id: makeId('vid'),
          url: normalized,
          label: recipeVideoLabelInput.value.trim(),
        });
      }
    }

    const newRecipe = {
      id: makeId('rec'),
      title,
      subtitle,
      emojis: emojis || '🍽️',
      themeId: selectedThemeId,
      instructions: recipeInstructionsInput.value.trim(),
      videos,
    };

    recipes.push(newRecipe);
    saveRecipes();
    renderRecipeList();
    closeModal(editorModal);
    showToast('Neues Rezept lokal gespeichert ✓');

    const lastCard = recipeListEl.lastElementChild;
    if (lastCard) {
      lastCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  // Export / Import JSON Backup
  exportBtn.addEventListener('click', () => {
    const payload = JSON.stringify(recipes, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meine-lieblingsgerichte-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup heruntergeladen ✓');
  });

  importBtn.addEventListener('click', () => importFileInput.click());

  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) throw new Error('Invalid format');
        recipes = parsed.map(sanitizeRecipe);
        saveRecipes();
        renderRecipeList();
        showToast('Backup geladen & lokal gespeichert ✓');
      } catch {
        showToast('Ungültige Backup-Datei');
      } finally {
        importFileInput.value = '';
      }
    };
    reader.readAsText(file);
  });

  // Initialize
  buildPickers();
  renderRecipeList();
})();
