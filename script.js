// TopbarPlus Maker v3.5.0 — Per-State Theme, Landscape Preview & Auto-Overflow fixedMenu

function createDefaultStates(overrides = {}) {
    return {
        Deselected: {
            label: overrides.label ?? '',
            image: overrides.image ?? '',
            bgColor: '#121215',
            bgTrans: 0.3,
            textColor: '#ffffff',
            strokeColor: '#ffffff',
            strokeTrans: 0.92,
            corner: 18,
            imgScale: 0.5
        },
        Selected: {
            label: overrides.labelSelected ?? '',
            image: overrides.imageSelected ?? '',
            bgColor: '#ffffff',
            bgTrans: 0.1,
            textColor: '#121215',
            strokeColor: '#ffffff',
            strokeTrans: 0.85,
            corner: 18,
            imgScale: 0.5
        },
        Viewing: {
            label: '',
            image: '',
            bgColor: '#22232a',
            bgTrans: 0.2,
            textColor: '#ffffff',
            strokeColor: '#818cf8',
            strokeTrans: 0.4,
            corner: 18,
            imgScale: 0.55
        }
    };
}

let icons = [
    {
        id: 'ic_1',
        varName: 'shopIcon',
        iconName: 'Shop',
        emoji: '🛒',
        align: 'Left',
        order: 1,
        width: 0,
        font: 'BuilderSans',
        caption: 'Buka Toko',
        captionHint: 'B',
        notice: 0,
        toggleKey: 'B',
        bindGui: 'ShopGui',
        dropdown: '',
        menu: '',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        activePreviewState: 'Deselected',
        states: createDefaultStates({ label: 'Shop', labelSelected: 'Close', image: '11419709766' })
    },
    {
        id: 'ic_2',
        varName: 'settingsIcon',
        iconName: 'Settings',
        emoji: '⚙️',
        align: 'Right',
        order: 1,
        width: 0,
        font: 'BuilderSans',
        caption: 'Pengaturan',
        captionHint: '',
        notice: 1,
        toggleKey: '',
        bindGui: '',
        dropdown: 'Audio, Graphics, Credits',
        menu: '',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        activePreviewState: 'Deselected',
        states: createDefaultStates({ label: '', image: '11419713314' })
    }
];

let selectedId = 'ic_1';
let currentEditState = 'Deselected'; // 'Deselected' | 'Selected' | 'Viewing'
let codeEditedManually = false;

function hexToRgba(hex, rblxTrans) {
    const clean = (hex || '#121215').replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 18;
    const g = parseInt(clean.substring(2, 4), 16) || 18;
    const b = parseInt(clean.substring(4, 6), 16) || 21;
    const t = isNaN(rblxTrans) ? 0.3 : Math.max(0, Math.min(1, rblxTrans));
    return `rgba(${r}, ${g}, ${b}, ${(1 - t).toFixed(2)})`;
}

function hexToRgbString(hex) {
    const clean = (hex || '#121215').replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 18;
    const g = parseInt(clean.substring(2, 4), 16) || 18;
    const b = parseInt(clean.substring(4, 6), 16) || 21;
    return `${r}, ${g}, ${b}`;
}

function setBgTheme(name, btn) {
    const stage = document.getElementById('landscapeStage');
    stage.className = `landscape-stage theme-${name}`;
    document.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

function setEditState(stateName, btn) {
    currentEditState = stateName;
    document.querySelectorAll('.state-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const activeIcon = icons.find(i => i.id === selectedId);
    if (activeIcon) {
        activeIcon.activePreviewState = stateName;
    }

    document.getElementById('lblStateTag1').textContent = stateName;
    document.getElementById('lblStateTag2').textContent = stateName;
    document.querySelectorAll('.state-tag-inline').forEach(el => el.textContent = stateName);

    renderAll();
}

function renderAll() {
    renderTopbar();
    renderIconTabs();
    loadFormValues();
    if (!codeEditedManually) {
        document.getElementById('codeArea').value = generateLuau();
    }
}

function buildPillElement(item) {
    const node = document.createElement('div');
    node.className = 'tb-node';
    node.dataset.iconId = item.id;

    const row = document.createElement('div');
    row.className = 'tb-row';

    // Determine effective state visual (fallback to Deselected if Selected/Viewing label/image empty)
    const baseState = item.states.Deselected;
    const curState = item.states[item.activePreviewState] || baseState;

    const effectiveLabel = curState.label !== '' ? curState.label : baseState.label;
    const effectiveImage = curState.image !== '' ? curState.image : baseState.image;
    const hasGraphic = Boolean(item.emoji || effectiveImage);
    const isIconOnly = !effectiveLabel && hasGraphic;

    const pill = document.createElement('div');
    pill.className = [
        'tb-pill',
        isIconOnly ? 'icon-only' : '',
        item.id === selectedId ? 'is-active-edit' : '',
        item.locked ? 'is-locked' : '',
        !item.enabled ? 'is-disabled' : ''
    ].filter(Boolean).join(' ');

    // Apply exact modifyTheme styles for activePreviewState
    pill.style.backgroundColor = hexToRgba(curState.bgColor, curState.bgTrans);
    pill.style.color = curState.textColor;
    pill.style.borderColor = hexToRgba(curState.strokeColor, curState.strokeTrans);
    pill.style.borderRadius = `${curState.corner}px`;
    if (item.width > 0) pill.style.minWidth = `${item.width}px`;

    // Hover Viewing state preview
    pill.onmouseenter = () => {
        if (item.activePreviewState === 'Deselected') {
            const v = item.states.Viewing;
            pill.style.backgroundColor = hexToRgba(v.bgColor, v.bgTrans);
            pill.style.color = v.textColor;
            pill.style.borderColor = hexToRgba(v.strokeColor, v.strokeTrans);
        }
    };
    pill.onmouseleave = () => {
        const s = item.states[item.activePreviewState] || baseState;
        pill.style.backgroundColor = hexToRgba(s.bgColor, s.bgTrans);
        pill.style.color = s.textColor;
        pill.style.borderColor = hexToRgba(s.strokeColor, s.strokeTrans);
    };

    pill.onclick = () => {
        selectedId = item.id;
        if (item.locked) {
            showToast(`${item.varName} sedang di-lock()`);
            renderAll();
            return;
        }
        if (item.oneClick) {
            showToast(`OneClick dipicu: ${item.varName}`);
        } else {
            const nextState = item.activePreviewState === 'Selected' ? 'Deselected' : 'Selected';
            if (nextState === 'Selected' && item.autoDeselect) {
                icons.forEach(other => {
                    if (other.id !== item.id) other.activePreviewState = 'Deselected';
                });
            }
            item.activePreviewState = nextState;
            currentEditState = nextState;
            syncStateButtonsUI(nextState);
        }

        // Toggle simulated ScreenGui
        const win = document.getElementById('simWindow');
        if (item.bindGui && item.activePreviewState === 'Selected') {
            document.getElementById('simWindowName').textContent = item.bindGui;
            win.style.display = 'block';
        } else if (item.bindGui) {
            win.style.display = 'none';
        }

        renderAll();
    };

    const iconSize = Math.round(15 * (curState.imgScale / 0.5));
    if (item.emoji) {
        const sp = document.createElement('span');
        sp.style.fontSize = `${Math.max(11, Math.min(20, iconSize))}px`;
        sp.textContent = item.emoji;
        pill.appendChild(sp);
    } else if (effectiveImage) {
        const sp = document.createElement('span');
        sp.style.fontSize = `${Math.max(11, Math.min(20, iconSize))}px`;
        sp.textContent = '🖼️';
        pill.appendChild(sp);
    }

    if (effectiveLabel) {
        const lbl = document.createElement('span');
        lbl.textContent = effectiveLabel;
        pill.appendChild(lbl);
    } else if (!hasGraphic) {
        const lbl = document.createElement('span');
        lbl.textContent = '?';
        pill.appendChild(lbl);
    }

    if (item.notice > 0) {
        const badge = document.createElement('span');
        badge.className = 'tb-badge';
        badge.textContent = item.notice > 99 ? '99+' : item.notice;
        pill.appendChild(badge);
    }

    if (item.caption) {
        const cap = document.createElement('div');
        cap.className = 'tb-caption';
        cap.textContent = item.caption;
        if (item.captionHint) {
            const hk = document.createElement('span');
            hk.className = 'tb-hint-key';
            hk.textContent = item.captionHint;
            cap.appendChild(hk);
        }
        pill.appendChild(cap);
    }

    row.appendChild(pill);

    // Horizontal setMenu when Selected
    const menus = item.menu ? item.menu.split(',').map(s => s.trim()).filter(Boolean) : [];
    if (item.activePreviewState === 'Selected' && menus.length > 0) {
        const hmenu = document.createElement('div');
        hmenu.className = 'tb-hmenu';
        menus.forEach(m => {
            const mi = document.createElement('div');
            mi.className = 'tb-hmenu-item';
            mi.textContent = m;
            mi.onclick = (e) => { e.stopPropagation(); showToast(`Menu: ${m}`); };
            hmenu.appendChild(mi);
        });
        row.appendChild(hmenu);
    }

    node.appendChild(row);

    // Vertical setDropdown when Selected
    const drops = item.dropdown ? item.dropdown.split(',').map(s => s.trim()).filter(Boolean) : [];
    if (item.activePreviewState === 'Selected' && drops.length > 0) {
        const drop = document.createElement('div');
        drop.className = 'tb-dropdown';
        drops.forEach(d => {
            const di = document.createElement('div');
            di.className = 'tb-drop-item';
            di.textContent = d;
            di.onclick = (e) => { e.stopPropagation(); showToast(`Dropdown: ${d}`); };
            drop.appendChild(di);
        });
        node.appendChild(drop);
    }

    return node;
}

function renderTopbar() {
    const leftBox = document.getElementById('leftIcons');
    const centerBox = document.getElementById('centerIcons');
    const rightBox = document.getElementById('rightIcons');
    const fixedWrap = document.getElementById('fixedMenuWrap');
    const fixedDrop = document.getElementById('fixedMenuDropdown');

    leftBox.innerHTML = '';
    centerBox.innerHTML = '';
    rightBox.innerHTML = '';
    fixedDrop.innerHTML = '';
    fixedWrap.style.display = 'none';

    const sorted = [...icons].sort((a, b) => a.order - b.order);

    sorted.forEach(item => {
        const el = buildPillElement(item);
        if (item.align === 'Center') centerBox.appendChild(el);
        else if (item.align === 'Right') rightBox.appendChild(el);
        else leftBox.appendChild(el);
    });

    // Overflow Detection: If topbar elements exceed landscape stage width, pack overflow into fixedMenu!
    const topbarEl = document.getElementById('rblxTopbar');
    const stageWidth = topbarEl.clientWidth - 24;
    const overflowItems = [];

    const checkOverflow = () => topbarEl.scrollWidth > stageWidth;

    if (checkOverflow()) {
        fixedWrap.style.display = 'block';
        const candidates = [
            ...Array.from(rightBox.children).reverse(),
            ...Array.from(centerBox.children).reverse(),
            ...Array.from(leftBox.children).reverse()
        ];

        for (const node of candidates) {
            if (!checkOverflow()) break;
            const id = node.dataset.iconId;
            const iconObj = icons.find(i => i.id === id);
            if (iconObj) overflowItems.unshift(iconObj);
            node.remove();
        }
    }

    if (overflowItems.length > 0) {
        fixedWrap.style.display = 'block';
        overflowItems.forEach(ov => {
            const row = document.createElement('div');
            row.className = 'tb-drop-item';
            const lbl = ov.states.Deselected.label || ov.varName;
            row.textContent = `${ov.emoji || '🔹'} ${lbl}`;
            row.onclick = (e) => {
                e.stopPropagation();
                selectedId = ov.id;
                fixedDrop.style.display = 'none';
                renderAll();
                showToast(`Dipilih dari fixedMenu: ${ov.varName}`);
            };
            fixedDrop.appendChild(row);
        });
    } else {
        fixedWrap.style.display = 'none';
        fixedDrop.style.display = 'none';
    }
}

function toggleFixedMenu(e) {
    e.stopPropagation();
    const drop = document.getElementById('fixedMenuDropdown');
    drop.style.display = drop.style.display === 'none' ? 'flex' : 'none';
}

window.addEventListener('resize', () => renderTopbar());

function syncStateButtonsUI(stateName) {
    document.querySelectorAll('.state-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.state === stateName);
    });
    document.getElementById('lblStateTag1').textContent = stateName;
    document.getElementById('lblStateTag2').textContent = stateName;
    document.querySelectorAll('.state-tag-inline').forEach(el => el.textContent = stateName);
}

function renderIconTabs() {
    const box = document.getElementById('iconTabs');
    box.innerHTML = '';
    icons.forEach(item => {
        const tab = document.createElement('div');
        tab.className = `icon-tab ${item.id === selectedId ? 'active' : ''}`;
        tab.textContent = `${item.emoji || '🔹'} ${item.varName}`;
        tab.onclick = () => {
            selectedId = item.id;
            currentEditState = item.activePreviewState;
            syncStateButtonsUI(currentEditState);
            renderAll();
        };
        box.appendChild(tab);
    });
}

function loadFormValues() {
    const item = icons.find(i => i.id === selectedId);
    if (!item) return;

    const st = item.states[currentEditState] || item.states.Deselected;

    document.getElementById('inVarName').value = item.varName;
    document.getElementById('inIconName').value = item.iconName;

    document.getElementById('inLabel').value = st.label;
    document.getElementById('inImage').value = st.image;

    document.getElementById('inBgColor').value = st.bgColor;
    document.getElementById('hexBgColor').textContent = st.bgColor;
    document.getElementById('inBgTrans').value = st.bgTrans;

    document.getElementById('inTextColor').value = st.textColor;
    document.getElementById('hexTextColor').textContent = st.textColor;

    document.getElementById('inStrokeColor').value = st.strokeColor;
    document.getElementById('hexStrokeColor').textContent = st.strokeColor;
    document.getElementById('inStrokeTrans').value = st.strokeTrans;

    document.getElementById('inCorner').value = st.corner;
    document.getElementById('inImgScale').value = st.imgScale;
    document.getElementById('inFont').value = item.font;

    document.getElementById('inAlign').value = item.align;
    document.getElementById('inOrder').value = item.order;
    document.getElementById('inWidth').value = item.width || '';
    document.getElementById('inDropdown').value = item.dropdown;
    document.getElementById('inMenu').value = item.menu;

    document.getElementById('inCaption').value = item.caption;
    document.getElementById('inCaptionHint').value = item.captionHint;
    document.getElementById('inNotice').value = item.notice || '';
    document.getElementById('inToggleKey').value = item.toggleKey;
    document.getElementById('inBindGui').value = item.bindGui;

    document.getElementById('inAutoDeselect').checked = item.autoDeselect;
    document.getElementById('inOneClick').checked = item.oneClick;
    document.getElementById('inLocked').checked = item.locked;
    document.getElementById('inEnabled').checked = item.enabled;
}

function updateField(key, val) {
    const item = icons.find(i => i.id === selectedId);
    if (!item) return;
    if (key === 'varName') val = val.replace(/[^a-zA-Z0-9_]/g, '') || 'customIcon';
    item[key] = val;
    codeEditedManually = false;
    setSyncText(false);
    renderTopbar();
    renderIconTabs();
    document.getElementById('codeArea').value = generateLuau();
}

function updateStateField(key, val) {
    const item = icons.find(i => i.id === selectedId);
    if (!item) return;
    const st = item.states[currentEditState];
    if (!st) return;

    if (key === 'image' && val !== st.image && currentEditState === 'Deselected') {
        item.emoji = val ? '🖼️' : '';
    }
    st[key] = val;

    if (key === 'bgColor') document.getElementById('hexBgColor').textContent = val;
    if (key === 'textColor') document.getElementById('hexTextColor').textContent = val;
    if (key === 'strokeColor') document.getElementById('hexStrokeColor').textContent = val;

    codeEditedManually = false;
    setSyncText(false);
    renderTopbar();
    renderIconTabs();
    document.getElementById('codeArea').value = generateLuau();
}

function applyPreset(assetId, emoji) {
    const item = icons.find(i => i.id === selectedId);
    if (!item) return;
    item.states[currentEditState].image = assetId;
    if (currentEditState === 'Deselected') item.emoji = emoji;
    codeEditedManually = false;
    renderAll();
}

function resetTheme() {
    const item = icons.find(i => i.id === selectedId);
    if (!item) return;
    const lblD = item.states.Deselected.label;
    const imgD = item.states.Deselected.image;
    const lblS = item.states.Selected.label;
    const imgS = item.states.Selected.image;
    item.states = createDefaultStates({ label: lblD, image: imgD, labelSelected: lblS, imageSelected: imgS });
    codeEditedManually = false;
    renderAll();
    showToast('Theme di-reset ke default TopbarPlus v3');
}

function addNewIcon() {
    const n = icons.length + 1;
    const id = 'ic_' + Date.now();
    icons.push({
        id,
        varName: `icon${n}`,
        iconName: '',
        emoji: '✨',
        align: 'Left',
        order: n,
        width: 0,
        font: 'BuilderSans',
        caption: '',
        captionHint: '',
        notice: 0,
        toggleKey: '',
        bindGui: '',
        dropdown: '',
        menu: '',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        activePreviewState: 'Deselected',
        states: createDefaultStates({ label: `Btn ${n}` })
    });
    selectedId = id;
    currentEditState = 'Deselected';
    syncStateButtonsUI('Deselected');
    codeEditedManually = false;
    renderAll();
}

function deleteSelectedIcon() {
    if (icons.length <= 1) {
        showToast('Minimal harus ada 1 icon');
        return;
    }
    icons = icons.filter(i => i.id !== selectedId);
    selectedId = icons[0].id;
    currentEditState = icons[0].activePreviewState;
    syncStateButtonsUI(currentEditState);
    codeEditedManually = false;
    renderAll();
}

function switchEditorTab(tab) {
    const isProps = tab === 'props';
    document.getElementById('tabProps').classList.toggle('active', isProps);
    document.getElementById('tabScript').classList.toggle('active', !isProps);
    document.getElementById('viewProps').classList.toggle('hidden', !isProps);
    document.getElementById('viewScript').classList.toggle('active', !isProps);
    document.getElementById('stateSwitcherBox').style.visibility = isProps ? 'visible' : 'hidden';

    if (!isProps && !codeEditedManually) {
        document.getElementById('codeArea').value = generateLuau();
    }
}

function escStr(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function fmtAsset(v) {
    const t = String(v).trim();
    if (t.startsWith('rbxassetid://')) return `"${escStr(t)}"`;
    const num = Number(t);
    return !isNaN(num) && t !== '' ? `${num}` : `"${escStr(t)}"`;
}

function generateLuau() {
    const lines = [
        `-- TopbarPlus v3.5.0 Script`,
        `-- Letakkan LocalScript ini di StarterPlayer > StarterPlayerScripts`,
        ``,
        `local Players = game:GetService("Players")`,
        `local ReplicatedStorage = game:GetService("ReplicatedStorage")`,
        `local player = Players.LocalPlayer`,
        `local playerGui = player:WaitForChild("PlayerGui")`,
        ``,
        `local Icon = require(ReplicatedStorage:WaitForChild("Icon"))`,
        ``
    ];

    icons.forEach(item => {
        const v = item.varName || 'customIcon';
        const d = item.states.Deselected;
        const s = item.states.Selected;
        const vw = item.states.Viewing;

        lines.push(`-- [${v}]`);
        lines.push(`local ${v} = Icon.new()`);
        if (item.iconName) lines.push(`\t:setName("${escStr(item.iconName)}")`);

        // Labels per state
        if (d.label) lines.push(`\t:setLabel("${escStr(d.label)}", "Deselected")`);
        if (s.label) lines.push(`\t:setLabel("${escStr(s.label)}", "Selected")`);
        if (vw.label) lines.push(`\t:setLabel("${escStr(vw.label)}", "Viewing")`);

        // Images per state
        if (d.image) lines.push(`\t:setImage(${fmtAsset(d.image)}, "Deselected")`);
        if (s.image) lines.push(`\t:setImage(${fmtAsset(s.image)}, "Selected")`);
        if (vw.image) lines.push(`\t:setImage(${fmtAsset(vw.image)}, "Viewing")`);

        if (item.align !== 'Left') lines.push(`\t:align("${item.align}")`);
        if (item.order !== 1) lines.push(`\t:setOrder(${item.order})`);
        if (item.width > 0) lines.push(`\t:setWidth(${item.width})`);
        if (item.font !== 'BuilderSans') lines.push(`\t:setTextFont("${item.font}")`);

        if (item.caption) lines.push(`\t:setCaption("${escStr(item.caption)}")`);
        if (item.captionHint) {
            const hk = item.captionHint.includes('Enum.KeyCode') ? item.captionHint : `Enum.KeyCode.${item.captionHint.toUpperCase()}`;
            lines.push(`\t:setCaptionHint(${hk})`);
        }
        if (item.notice > 0) lines.push(`\t:notify(${item.notice})`);
        if (item.toggleKey) {
            const tk = item.toggleKey.includes('Enum.KeyCode') ? item.toggleKey : `Enum.KeyCode.${item.toggleKey.toUpperCase()}`;
            lines.push(`\t:bindToggleKey(${tk})`);
        }

        if (!item.autoDeselect) lines.push(`\t:autoDeselect(false)`);
        if (item.oneClick) lines.push(`\t:oneClick(true)`);
        if (item.locked) lines.push(`\t:lock()`);
        if (!item.enabled) lines.push(`\t:setEnabled(false)`);

        // Per-state modifyTheme
        const themeMods = [];
        const statesList = [
            { name: 'Deselected', data: d, defBg: '#121215', defTrans: 0.3, defTxt: '#ffffff', defStroke: '#ffffff', defStrokeT: 0.92 },
            { name: 'Selected', data: s, defBg: '#ffffff', defTrans: 0.1, defTxt: '#121215', defStroke: '#ffffff', defStrokeT: 0.85 },
            { name: 'Viewing', data: vw, defBg: '#22232a', defTrans: 0.2, defTxt: '#ffffff', defStroke: '#818cf8', defStrokeT: 0.4 }
        ];

        statesList.forEach(st => {
            const stData = st.data;
            if (stData.bgColor !== st.defBg) {
                themeMods.push(`\t\t{"Widget", "BackgroundColor3", Color3.fromRGB(${hexToRgbString(stData.bgColor)}), "${st.name}"}`);
            }
            if (stData.bgTrans !== st.defTrans) {
                themeMods.push(`\t\t{"Widget", "BackgroundTransparency", ${stData.bgTrans}, "${st.name}"}`);
            }
            if (stData.textColor !== st.defTxt) {
                themeMods.push(`\t\t{"IconLabel", "TextColor3", Color3.fromRGB(${hexToRgbString(stData.textColor)}), "${st.name}"}`);
                themeMods.push(`\t\t{"IconImage", "ImageColor3", Color3.fromRGB(${hexToRgbString(stData.textColor)}), "${st.name}"}`);
            }
            if (stData.strokeColor !== st.defStroke) {
                themeMods.push(`\t\t{"WidgetBorder", "Color", Color3.fromRGB(${hexToRgbString(stData.strokeColor)}), "${st.name}"}`);
            }
            if (stData.strokeTrans !== st.defStrokeT) {
                themeMods.push(`\t\t{"WidgetBorder", "Transparency", ${stData.strokeTrans}, "${st.name}"}`);
            }
            if (stData.corner !== 18) {
                themeMods.push(`\t\t{"WidgetCorner", "CornerRadius", UDim.new(0, ${stData.corner}), "${st.name}"}`);
            }
            if (stData.imgScale !== 0.5) {
                themeMods.push(`\t\t{"IconImageScale", "Value", ${stData.imgScale}, "${st.name}"}`);
            }
        });

        if (themeMods.length > 0) {
            lines.push(`\t:modifyTheme({\n${themeMods.join(',\n')}\n\t})`);
        }

        const drops = item.dropdown ? item.dropdown.split(',').map(x => x.trim()).filter(Boolean) : [];
        if (drops.length > 0) {
            const dStr = drops.map(x => `\t\tIcon.new():setLabel("${escStr(x)}")`).join(',\n');
            lines.push(`\t:setDropdown({\n${dStr}\n\t})`);
        }

        const menus = item.menu ? item.menu.split(',').map(x => x.trim()).filter(Boolean) : [];
        if (menus.length > 0) {
            const mStr = menus.map(x => `\t\tIcon.new():setLabel("${escStr(x)}")`).join(',\n');
            lines.push(`\t:setMenu({\n${mStr}\n\t})`);
        }

        if (item.bindGui) {
            const g = escStr(item.bindGui);
            lines.push(``);
            lines.push(`local gui_${v} = playerGui:FindFirstChild("${g}", true)`);
            lines.push(`if gui_${v} then`);
            lines.push(`\t${v}:bindToggleItem(gui_${v})`);
            lines.push(`end`);
        } else {
            lines.push(``);
            lines.push(`${v}.toggled:Connect(function(isSelected)`);
            lines.push(`\tprint("${v} toggled:", isSelected)`);
            lines.push(`end)`);
        }
        lines.push(``);
    });

    return lines.join('\n');
}

function onCodeTyped() {
    codeEditedManually = true;
    setSyncText(true);
}

function setSyncText(dirty) {
    document.getElementById('syncStatus').textContent = dirty
        ? 'Diedit manual — Klik "Sync ke Preview"'
        : 'Auto-synced dengan Properties';
}

function parseCodeToState() {
    const code = document.getElementById('codeArea').value;
    const parts = code.split(/local\s+([a-zA-Z0-9_]+)\s*=\s*Icon\.new\(\)/g);
    if (parts.length < 3) {
        showToast('Tidak ada blok Icon.new() ditemukan');
        return;
    }
    const nextIcons = [];
    for (let i = 1; i < parts.length; i += 2) {
        const varName = parts[i];
        const body = parts[i + 1] || '';
        const old = icons.find(ic => ic.varName === varName);

        const lblD = body.match(/:setLabel\("([^"]*)"(?:,\s*"Deselected")?\)/);
        const lblS = body.match(/:setLabel\("([^"]*)",\s*"Selected"\)/);
        const imgD = body.match(/:setImage\(([^,)]+)(?:,\s*"Deselected")?\)/);
        const imgS = body.match(/:setImage\(([^,)]+),\s*"Selected"\)/);
        const alignM = body.match(/:align\("([^"]*)"\)/);
        const orderM = body.match(/:setOrder\((\d+)\)/);

        const st = old ? JSON.parse(JSON.stringify(old.states)) : createDefaultStates();
        if (lblD) st.Deselected.label = lblD[1];
        if (lblS) st.Selected.label = lblS[1];
        if (imgD) st.Deselected.image = imgD[1].replace(/["']/g, '').trim();
        if (imgS) st.Selected.image = imgS[1].replace(/["']/g, '').trim();

        nextIcons.push({
            id: old ? old.id : 'ic_' + Date.now() + '_' + i,
            varName,
            iconName: old ? old.iconName : '',
            emoji: old ? old.emoji : (st.Deselected.image ? '🖼️' : '✨'),
            align: alignM ? alignM[1] : 'Left',
            order: orderM ? parseInt(orderM[1]) : 1,
            width: old ? old.width : 0,
            font: old ? old.font : 'BuilderSans',
            caption: old ? old.caption : '',
            captionHint: old ? old.captionHint : '',
            notice: old ? old.notice : 0,
            toggleKey: old ? old.toggleKey : '',
            bindGui: old ? old.bindGui : '',
            dropdown: old ? old.dropdown : '',
            menu: old ? old.menu : '',
            autoDeselect: old ? old.autoDeselect : true,
            oneClick: old ? old.oneClick : false,
            locked: old ? old.locked : false,
            enabled: true,
            activePreviewState: 'Deselected',
            states: st
        });
    }
    if (nextIcons.length > 0) {
        icons = nextIcons;
        selectedId = icons[0].id;
        codeEditedManually = false;
        setSyncText(false);
        renderAll();
        showToast('Preview diperbarui dari Script!');
    }
}

function copyLuau() {
    navigator.clipboard.writeText(document.getElementById('codeArea').value).then(() => {
        showToast('Script Luau berhasil di-copy!');
    });
}

function getStudioCommand() {
    const src = document.getElementById('codeArea').value;
    return `-- Jalankan di Command Bar Roblox Studio (View > Command Bar)
local RS = game:GetService("ReplicatedStorage")
local SPS = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")

if not RS:FindFirstChild("Icon") then
    local ok, objs = pcall(function() return game:GetObjects("rbxassetid://6311707237") end)
    if ok and objs and objs[1] then
        local mod = objs[1]:FindFirstChild("Icon", true) or objs[1]
        mod.Name = "Icon"
        mod.Parent = RS
        print("[TopbarPlus Maker] Module Icon berhasil dipasang!")
    else
        warn("[TopbarPlus Maker] Masukkan Module Icon secara manual ke ReplicatedStorage.")
    end
end

local old = SPS:FindFirstChild("TopbarSetup")
if old then old:Destroy() end
local ls = Instance.new("LocalScript")
ls.Name = "TopbarSetup"
ls.Source = [==[${src}]==]
ls.Parent = SPS
print("[TopbarPlus Maker] TopbarSetup berhasil dibuat!")`;
}

function openExportModal() {
    document.getElementById('cmdBox').textContent = getStudioCommand();
    document.getElementById('exportModal').classList.add('open');
}

function closeExportModal() {
    document.getElementById('exportModal').classList.remove('open');
}

function copyCommandBar() {
    navigator.clipboard.writeText(getStudioCommand()).then(() => {
        showToast('Command Bar di-copy! Paste di Roblox Studio.');
    });
}

function downloadLuaFile() {
    const blob = new Blob([document.getElementById('codeArea').value], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'TopbarSetup.client.lua';
    a.click();
    showToast('File TopbarSetup.client.lua didownload!');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window._tt);
    window._tt = setTimeout(() => t.classList.remove('show'), 2200);
}

renderAll();
