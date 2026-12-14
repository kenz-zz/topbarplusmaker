// TopbarPlus Maker v3.5.0 — Complete Interactive State & Luau Generator

let icons = [
    {
        id: 'tb_1',
        varName: 'shopIcon',
        iconName: 'ShopButton',
        label: 'Shop',
        labelSelected: 'Close',
        image: '11419709766',
        imageSelected: '',
        emoji: '🛒',
        align: 'Left',
        order: 1,
        width: 0,
        cornerRadius: 22,
        imageScale: 0.5,
        textFont: 'BuilderSans',
        caption: 'Open Shop',
        captionHint: 'B',
        notice: 0,
        toggleKey: 'B',
        bindGui: 'ShopGui',
        dropdown: '',
        menu: '',
        bgColor: '#121215',
        bgTrans: 0.3,
        textColor: '#ffffff',
        selBgColor: '#ffffff',
        selBgTrans: 0.1,
        selTextColor: '#121215',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        isSelected: false
    },
    {
        id: 'tb_2',
        varName: 'settingsIcon',
        iconName: 'SettingsMenu',
        label: '',
        labelSelected: '',
        image: '11419713314',
        imageSelected: '',
        emoji: '⚙️',
        align: 'Right',
        order: 1,
        width: 0,
        cornerRadius: 22,
        imageScale: 0.5,
        textFont: 'BuilderSans',
        caption: 'Settings',
        captionHint: '',
        notice: 2,
        toggleKey: '',
        bindGui: '',
        dropdown: 'Audio, Graphics, Controls, Credits',
        menu: '',
        bgColor: '#121215',
        bgTrans: 0.3,
        textColor: '#ffffff',
        selBgColor: '#ffffff',
        selBgTrans: 0.1,
        selTextColor: '#121215',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        isSelected: false
    }
];

let selectedIconId = 'tb_1';
let isCodeDirty = false;

// Helper: Hex + Roblox Transparency (0=opaque, 1=invisible) -> CSS rgba()
function hexToRgba(hex, robloxTrans) {
    const clean = (hex || '#121215').replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 18;
    const g = parseInt(clean.substring(2, 4), 16) || 18;
    const b = parseInt(clean.substring(4, 6), 16) || 21;
    const alpha = Math.max(0, Math.min(1, 1 - (isNaN(robloxTrans) ? 0.3 : robloxTrans)));
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

function hexToRgbTuple(hex) {
    const clean = (hex || '#121215').replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16) || 18;
    const g = parseInt(clean.substring(2, 4), 16) || 18;
    const b = parseInt(clean.substring(4, 6), 16) || 21;
    return `${r}, ${g}, ${b}`;
}

function setPreviewBg(mode, btnEl) {
    const pane = document.getElementById('previewPane');
    pane.className = `preview-pane theme-${mode}`;
    document.querySelectorAll('.env-btn').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
}

function renderAll() {
    renderTopbarPreview();
    renderBottomStrip();
    populatePropertiesForm();
    if (!isCodeDirty) {
        document.getElementById('luauCodeArea').value = buildLuauScript();
    }
}

function renderTopbarPreview() {
    const leftGroup = document.getElementById('previewLeft');
    const centerGroup = document.getElementById('previewCenter');
    const rightGroup = document.getElementById('previewRight');

    const unibar = leftGroup.querySelector('.roblox-core-unibar');
    leftGroup.innerHTML = '';
    if (unibar) leftGroup.appendChild(unibar);
    centerGroup.innerHTML = '';
    rightGroup.innerHTML = '';

    const sortedIcons = [...icons].sort((a, b) => a.order - b.order);

    sortedIcons.forEach(item => {
        const wrap = document.createElement('div');
        wrap.className = 'tb3-widget-wrap';

        const rowFlex = document.createElement('div');
        rowFlex.className = 'tb3-row-flex';

        const pill = document.createElement('div');
        const activeLabel = item.isSelected && item.labelSelected ? item.labelSelected : item.label;
        const hasGraphic = Boolean(item.emoji || item.image);
        const isIconOnly = !activeLabel && hasGraphic;

        pill.className = [
            'tb3-icon',
            isIconOnly ? 'icon-only' : '',
            item.id === selectedIconId ? 'is-editing' : '',
            item.locked ? 'is-locked' : '',
            !item.enabled ? 'is-disabled' : ''
        ].filter(Boolean).join(' ');

        // Apply authentic TopbarPlus colors, transparency & cornerRadius
        if (item.isSelected) {
            pill.style.backgroundColor = hexToRgba(item.selBgColor, item.selBgTrans);
            pill.style.color = item.selTextColor;
        } else {
            pill.style.backgroundColor = hexToRgba(item.bgColor, item.bgTrans);
            pill.style.color = item.textColor;
        }
        pill.style.borderRadius = `${item.cornerRadius}px`;
        if (item.width && item.width > 0) {
            pill.style.minWidth = `${item.width}px`;
        }

        // Font simulation
        if (item.textFont === 'Code') pill.style.fontFamily = "'JetBrains Mono', monospace";
        else if (item.textFont === 'FredokaOne') pill.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
        else pill.style.fontFamily = "inherit";

        pill.onclick = () => {
            selectedIconId = item.id;
            if (item.locked) {
                showToast(`${item.varName} sedang di-lock()`);
                renderAll();
                return;
            }
            if (item.oneClick) {
                showToast(`OneClick event dijalankan: ${item.varName}`);
            } else {
                if (item.autoDeselect) {
                    icons.forEach(other => {
                        if (other.id !== item.id) other.isSelected = false;
                    });
                }
                item.isSelected = !item.isSelected;
            }

            // Handle simulated bound ScreenGui
            const simGui = document.getElementById('simScreenGui');
            if (item.bindGui && item.isSelected) {
                document.getElementById('simGuiTitle').textContent = item.bindGui;
                simGui.style.display = 'block';
            } else if (item.bindGui && !item.isSelected) {
                simGui.style.display = 'none';
            }

            renderAll();
        };

        // Icon visual
        const scalePx = Math.round(18 * (item.imageScale / 0.5));
        if (item.emoji) {
            const em = document.createElement('span');
            em.style.fontSize = `${Math.max(12, Math.min(24, scalePx))}px`;
            em.textContent = item.emoji;
            pill.appendChild(em);
        } else if (item.image) {
            const imgTag = document.createElement('span');
            imgTag.style.fontSize = `${Math.max(12, Math.min(22, scalePx))}px`;
            imgTag.textContent = '🖼️';
            pill.appendChild(imgTag);
        }

        // Label text
        if (activeLabel) {
            const lbl = document.createElement('span');
            lbl.textContent = activeLabel;
            pill.appendChild(lbl);
        } else if (!hasGraphic) {
            const fallback = document.createElement('span');
            fallback.textContent = '?';
            pill.appendChild(fallback);
        }

        // Notify badge
        if (item.notice && item.notice > 0) {
            const badge = document.createElement('span');
            badge.className = 'tb3-notice';
            badge.textContent = item.notice > 99 ? '99+' : item.notice;
            pill.appendChild(badge);
        }

        // Hover Caption + Hint
        if (item.caption) {
            const cap = document.createElement('div');
            cap.className = 'tb3-caption';
            cap.textContent = item.caption;
            if (item.captionHint) {
                const hint = document.createElement('span');
                hint.className = 'tb3-caption-hint';
                hint.textContent = item.captionHint.replace('Enum.KeyCode.', '');
                cap.appendChild(hint);
            }
            pill.appendChild(cap);
        }

        rowFlex.appendChild(pill);

        // Horizontal Menu (setMenu) when selected
        const menuList = item.menu ? item.menu.split(',').map(s => s.trim()).filter(Boolean) : [];
        if (item.isSelected && menuList.length > 0) {
            const menuBar = document.createElement('div');
            menuBar.className = 'tb3-menu-bar';
            menuList.forEach(m => {
                const mItem = document.createElement('div');
                mItem.className = 'tb3-menu-item';
                mItem.textContent = m;
                mItem.onclick = (e) => {
                    e.stopPropagation();
                    showToast(`Menu item dipilih: ${m}`);
                };
                menuBar.appendChild(mItem);
            });
            rowFlex.appendChild(menuBar);
        }

        wrap.appendChild(rowFlex);

        // Vertical Dropdown (setDropdown) when selected
        const dropList = item.dropdown ? item.dropdown.split(',').map(s => s.trim()).filter(Boolean) : [];
        if (item.isSelected && dropList.length > 0) {
            const dropBox = document.createElement('div');
            dropBox.className = 'tb3-dropdown';
            dropList.forEach(d => {
                const dItem = document.createElement('div');
                dItem.className = 'tb3-dropdown-item';
                dItem.textContent = d;
                dItem.onclick = (e) => {
                    e.stopPropagation();
                    showToast(`Dropdown diklik: ${d}`);
                };
                dropBox.appendChild(dItem);
            });
            wrap.appendChild(dropBox);
        }

        if (item.align === 'Center') centerGroup.appendChild(wrap);
        else if (item.align === 'Right') rightGroup.appendChild(wrap);
        else leftGroup.appendChild(wrap);
    });

    // Quick "+ Icon" pill right inside Left Topbar
    const quickAddBtn = document.createElement('button');
    quickAddBtn.className = 'tb3-quick-add';
    quickAddBtn.innerHTML = '+ Icon';
    quickAddBtn.onclick = addNewIcon;
    leftGroup.appendChild(quickAddBtn);
}

function closeSimGui() {
    document.getElementById('simScreenGui').style.display = 'none';
}

function renderBottomStrip() {
    const strip = document.getElementById('iconStripList');
    strip.innerHTML = '';
    icons.forEach(item => {
        const el = document.createElement('div');
        el.className = `strip-pill ${item.id === selectedIconId ? 'active' : ''}`;
        el.textContent = `${item.emoji || '🔹'} ${item.varName} (${item.align})`;
        el.onclick = () => {
            selectedIconId = item.id;
            renderAll();
        };
        strip.appendChild(el);
    });
}

function populatePropertiesForm() {
    const item = icons.find(i => i.id === selectedIconId);
    if (!item) return;

    document.getElementById('pVarName').value = item.varName;
    document.getElementById('pIconName').value = item.iconName;
    document.getElementById('pLabel').value = item.label;
    document.getElementById('pLabelSelected').value = item.labelSelected;
    document.getElementById('pImage').value = item.image;
    document.getElementById('pImageSelected').value = item.imageSelected;

    document.getElementById('pAlign').value = item.align;
    document.getElementById('pOrder').value = item.order;
    document.getElementById('pWidth').value = item.width || '';
    document.getElementById('pCornerRadius').value = item.cornerRadius;
    document.getElementById('pImageScale').value = item.imageScale;
    document.getElementById('pTextFont').value = item.textFont;

    document.getElementById('pCaption').value = item.caption;
    document.getElementById('pCaptionHint').value = item.captionHint;
    document.getElementById('pNotice').value = item.notice || '';
    document.getElementById('pToggleKey').value = item.toggleKey;
    document.getElementById('pBindGui').value = item.bindGui;

    document.getElementById('pDropdown').value = item.dropdown;
    document.getElementById('pMenu').value = item.menu;

    document.getElementById('pBgColor').value = item.bgColor;
    document.getElementById('pBgColorHex').textContent = item.bgColor;
    document.getElementById('pBgTrans').value = item.bgTrans;
    document.getElementById('pTextColor').value = item.textColor;
    document.getElementById('pTextColorHex').textContent = item.textColor;

    document.getElementById('pSelBgColor').value = item.selBgColor;
    document.getElementById('pSelBgColorHex').textContent = item.selBgColor;
    document.getElementById('pSelBgTrans').value = item.selBgTrans;
    document.getElementById('pSelTextColor').value = item.selTextColor;
    document.getElementById('pSelTextColorHex').textContent = item.selTextColor;

    document.getElementById('pAutoDeselect').checked = item.autoDeselect;
    document.getElementById('pOneClick').checked = item.oneClick;
    document.getElementById('pLocked').checked = item.locked;
    document.getElementById('pEnabled').checked = item.enabled;
}

function updateIconProp(key, value) {
    const item = icons.find(i => i.id === selectedIconId);
    if (!item) return;

    if (key === 'varName') {
        value = value.replace(/[^a-zA-Z0-9_]/g, '') || 'customIcon';
    }
    if (key === 'image' && value !== item.image) {
        item.emoji = value ? '🖼️' : '';
    }
    if (key === 'bgColor') document.getElementById('pBgColorHex').textContent = value;
    if (key === 'textColor') document.getElementById('pTextColorHex').textContent = value;
    if (key === 'selBgColor') document.getElementById('pSelBgColorHex').textContent = value;
    if (key === 'selTextColor') document.getElementById('pSelTextColorHex').textContent = value;

    item[key] = value;
    isCodeDirty = false;
    setSyncBadge(false);
    renderTopbarPreview();
    renderBottomStrip();
    document.getElementById('luauCodeArea').value = buildLuauScript();
}

function setPresetIcon(assetId, emoji) {
    const item = icons.find(i => i.id === selectedIconId);
    if (!item) return;
    item.image = assetId;
    item.emoji = emoji;
    isCodeDirty = false;
    setSyncBadge(false);
    renderAll();
}

function resetIconTheme() {
    const item = icons.find(i => i.id === selectedIconId);
    if (!item) return;
    item.bgColor = '#121215';
    item.bgTrans = 0.3;
    item.textColor = '#ffffff';
    item.selBgColor = '#ffffff';
    item.selBgTrans = 0.1;
    item.selTextColor = '#121215';
    item.cornerRadius = 22;
    isCodeDirty = false;
    renderAll();
    showToast('Theme dikembalikan ke default Roblox Unibar');
}

function addNewIcon() {
    const idx = icons.length + 1;
    const newId = 'tb_' + Date.now();
    icons.push({
        id: newId,
        varName: `icon${idx}`,
        iconName: '',
        label: `Button ${idx}`,
        labelSelected: '',
        image: '',
        imageSelected: '',
        emoji: '✨',
        align: 'Left',
        order: idx,
        width: 0,
        cornerRadius: 22,
        imageScale: 0.5,
        textFont: 'BuilderSans',
        caption: '',
        captionHint: '',
        notice: 0,
        toggleKey: '',
        bindGui: '',
        dropdown: '',
        menu: '',
        bgColor: '#121215',
        bgTrans: 0.3,
        textColor: '#ffffff',
        selBgColor: '#ffffff',
        selBgTrans: 0.1,
        selTextColor: '#121215',
        autoDeselect: true,
        oneClick: false,
        locked: false,
        enabled: true,
        isSelected: false
    });
    selectedIconId = newId;
    isCodeDirty = false;
    renderAll();
    showToast('Icon baru ditambahkan!');
}

function duplicateCurrentIcon() {
    const src = icons.find(i => i.id === selectedIconId);
    if (!src) return;
    const clone = JSON.parse(JSON.stringify(src));
    clone.id = 'tb_' + Date.now();
    clone.varName = src.varName + '_copy';
    clone.order = src.order + 1;
    clone.isSelected = false;
    icons.push(clone);
    selectedIconId = clone.id;
    isCodeDirty = false;
    renderAll();
    showToast('Icon berhasil diduplikat!');
}

function deleteCurrentIcon() {
    if (icons.length <= 1) {
        showToast('Minimal harus tersisa 1 icon.');
        return;
    }
    icons = icons.filter(i => i.id !== selectedIconId);
    selectedIconId = icons[0].id;
    isCodeDirty = false;
    renderAll();
    showToast('Icon dihapus');
}

// Switch Editor Mode (Properties <-> Script)
function switchMode(mode) {
    const btnProps = document.getElementById('btnModeProps');
    const btnScript = document.getElementById('btnModeScript');
    const panelProps = document.getElementById('panelProperties');
    const panelScript = document.getElementById('panelScript');

    if (mode === 'properties') {
        btnProps.classList.add('active');
        btnScript.classList.remove('active');
        panelProps.classList.remove('hidden');
        panelScript.classList.remove('active');
    } else {
        btnScript.classList.add('active');
        btnProps.classList.remove('active');
        panelProps.classList.add('hidden');
        panelScript.classList.add('active');
        if (!isCodeDirty) {
            document.getElementById('luauCodeArea').value = buildLuauScript();
        }
    }
}

function escLuau(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function formatAssetArg(val) {
    const trimmed = String(val).trim();
    if (trimmed.startsWith('rbxassetid://')) return `"${escLuau(trimmed)}"`;
    const num = Number(trimmed);
    return !isNaN(num) && trimmed !== '' ? `${num}` : `"${escLuau(trimmed)}"`;
}

// Generate Complete TopbarPlus v3.5.0 Luau Script
function buildLuauScript() {
    const out = [
        `-- Generated with TopbarPlus Maker (v3.5.0)`,
        `-- Place this LocalScript inside StarterPlayer > StarterPlayerScripts`,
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
        out.push(`-- [${v}]`);
        out.push(`local ${v} = Icon.new()`);

        if (item.iconName) out.push(`\t:setName("${escLuau(item.iconName)}")`);
        if (item.label) out.push(`\t:setLabel("${escLuau(item.label)}")`);
        if (item.labelSelected) out.push(`\t:setLabel("${escLuau(item.labelSelected)}", "Selected")`);
        if (item.image) out.push(`\t:setImage(${formatAssetArg(item.image)})`);
        if (item.imageSelected) out.push(`\t:setImage(${formatAssetArg(item.imageSelected)}, "Selected")`);
        if (item.caption) out.push(`\t:setCaption("${escLuau(item.caption)}")`);
        if (item.captionHint) {
            const hintKey = item.captionHint.includes('Enum.KeyCode') ? item.captionHint : `Enum.KeyCode.${item.captionHint.toUpperCase()}`;
            out.push(`\t:setCaptionHint(${hintKey})`);
        }
        if (item.align && item.align !== 'Left') out.push(`\t:align("${item.align}")`);
        if (item.order && item.order !== 1) out.push(`\t:setOrder(${item.order})`);
        if (item.width && item.width > 0) out.push(`\t:setWidth(${item.width})`);
        if (item.cornerRadius !== 22) out.push(`\t:setCornerRadius(0, ${item.cornerRadius})`);
        if (item.imageScale !== 0.5) out.push(`\t:setImageScale(${item.imageScale})`);
        if (item.textFont && item.textFont !== 'BuilderSans') out.push(`\t:setTextFont("${item.textFont}")`);
        if (item.notice && item.notice > 0) out.push(`\t:notify(${item.notice})`);
        if (item.toggleKey) {
            const tk = item.toggleKey.includes('Enum.KeyCode') ? item.toggleKey : `Enum.KeyCode.${item.toggleKey.toUpperCase()}`;
            out.push(`\t:bindToggleKey(${tk})`);
        }
        if (!item.autoDeselect) out.push(`\t:autoDeselect(false)`);
        if (item.oneClick) out.push(`\t:oneClick(true)`);
        if (item.locked) out.push(`\t:lock()`);
        if (!item.enabled) out.push(`\t:setEnabled(false)`);

        // Theme modifications if customized
        const mods = [];
        if (item.bgColor !== '#121215') mods.push(`\t\t{"Widget", "BackgroundColor3", Color3.fromRGB(${hexToRgbTuple(item.bgColor)}), "Deselected"}`);
        if (item.bgTrans !== 0.3) mods.push(`\t\t{"Widget", "BackgroundTransparency", ${item.bgTrans}, "Deselected"}`);
        if (item.textColor !== '#ffffff') mods.push(`\t\t{"IconLabel", "TextColor3", Color3.fromRGB(${hexToRgbTuple(item.textColor)}), "Deselected"}`);
        if (item.selBgColor !== '#ffffff') mods.push(`\t\t{"Widget", "BackgroundColor3", Color3.fromRGB(${hexToRgbTuple(item.selBgColor)}), "Selected"}`);
        if (item.selBgTrans !== 0.1) mods.push(`\t\t{"Widget", "BackgroundTransparency", ${item.selBgTrans}, "Selected"}`);
        if (item.selTextColor !== '#121215') mods.push(`\t\t{"IconLabel", "TextColor3", Color3.fromRGB(${hexToRgbTuple(item.selTextColor)}), "Selected"}`);

        if (mods.length > 0) {
            out.push(`\t:modifyTheme({\n${mods.join(',\n')}\n\t})`);
        }

        // Dropdown
        const drops = item.dropdown ? item.dropdown.split(',').map(s => s.trim()).filter(Boolean) : [];
        if (drops.length > 0) {
            const dCode = drops.map(d => `\t\tIcon.new():setLabel("${escLuau(d)}")`).join(',\n');
            out.push(`\t:setDropdown({\n${dCode}\n\t})`);
        }

        // Horizontal Menu
        const menus = item.menu ? item.menu.split(',').map(s => s.trim()).filter(Boolean) : [];
        if (menus.length > 0) {
            const mCode = menus.map(m => `\t\tIcon.new():setLabel("${escLuau(m)}")`).join(',\n');
            out.push(`\t:setMenu({\n${mCode}\n\t})`);
        }

        // Bind ScreenGui or default event listener
        if (item.bindGui) {
            const gName = escLuau(item.bindGui);
            out.push(``);
            out.push(`local targetGui_${v} = playerGui:FindFirstChild("${gName}", true)`);
            out.push(`if targetGui_${v} then`);
            out.push(`\t${v}:bindToggleItem(targetGui_${v})`);
            out.push(`end`);
        } else {
            out.push(``);
            out.push(`${v}.toggled:Connect(function(isSelected)`);
            out.push(`\tprint("${v} state:", isSelected)`);
            out.push(`end)`);
        }

        out.push(``);
    });

    return out.join('\n');
}

function markCodeDirty() {
    isCodeDirty = true;
    setSyncBadge(true);
}

function setSyncBadge(dirty) {
    const badge = document.getElementById('syncBadge');
    if (dirty) {
        badge.innerHTML = `<span class="dot amber"></span><span>Diedit manual — Klik "Sync ke Preview" untuk update visual</span>`;
    } else {
        badge.innerHTML = `<span class="dot green"></span><span>Auto-synced dengan Properties</span>`;
    }
}

function syncCodeToProps() {
    const code = document.getElementById('luauCodeArea').value;
    const segments = code.split(/local\s+([a-zA-Z0-9_]+)\s*=\s*Icon\.new\(\)/g);
    if (segments.length < 3) {
        showToast('Tidak ditemukan blok Icon.new() di script.');
        return;
    }

    const updated = [];
    for (let i = 1; i < segments.length; i += 2) {
        const varName = segments[i];
        const body = segments[i + 1] || '';
        const prev = icons.find(ic => ic.varName === varName);

        const labelM = body.match(/:setLabel\("([^"]*)"\)/);
        const labelSelM = body.match(/:setLabel\("([^"]*)",\s*"Selected"\)/);
        const imgM = body.match(/:setImage\(([^,)]+)\)/);
        const capM = body.match(/:setCaption\("([^"]*)"\)/);
        const alignM = body.match(/:align\("([^"]*)"\)/);
        const orderM = body.match(/:setOrder\((\d+)\)/);
        const widthM = body.match(/:setWidth\((\d+)\)/);
        const noticeM = body.match(/:notify\((\d+)\)/);
        const oneClickM = /:oneClick\(true\)/.test(body);
        const autoDeselectFalse = /:autoDeselect\(false\)/.test(body);
        const lockedM = /:lock\(\)/.test(body);

        let dropdownStr = '';
        const dropMatch = body.match(/:setDropdown\(\{([\s\S]*?)\}\)/);
        if (dropMatch) {
            dropdownStr = [...dropMatch[1].matchAll(/:setLabel\("([^"]*)"\)/g)].map(m => m[1]).join(', ');
        }

        let menuStr = '';
        const menuMatch = body.match(/:setMenu\(\{([\s\S]*?)\}\)/);
        if (menuMatch) {
            menuStr = [...menuMatch[1].matchAll(/:setLabel\("([^"]*)"\)/g)].map(m => m[1]).join(', ');
        }

        const rawImg = imgM ? imgM[1].replace(/["']/g, '').trim() : '';

        updated.push({
            id: prev ? prev.id : 'tb_' + Date.now() + '_' + i,
            varName,
            iconName: prev ? prev.iconName : '',
            label: labelM ? labelM[1] : '',
            labelSelected: labelSelM ? labelSelM[1] : '',
            image: rawImg,
            imageSelected: prev ? prev.imageSelected : '',
            emoji: prev && prev.image === rawImg ? prev.emoji : (rawImg ? '🖼️' : '✨'),
            align: alignM ? alignM[1] : 'Left',
            order: orderM ? parseInt(orderM[1]) : 1,
            width: widthM ? parseInt(widthM[1]) : 0,
            cornerRadius: prev ? prev.cornerRadius : 22,
            imageScale: prev ? prev.imageScale : 0.5,
            textFont: prev ? prev.textFont : 'BuilderSans',
            caption: capM ? capM[1] : '',
            captionHint: prev ? prev.captionHint : '',
            notice: noticeM ? parseInt(noticeM[1]) : 0,
            toggleKey: prev ? prev.toggleKey : '',
            bindGui: prev ? prev.bindGui : '',
            dropdown: dropdownStr,
            menu: menuStr,
            bgColor: prev ? prev.bgColor : '#121215',
            bgTrans: prev ? prev.bgTrans : 0.3,
            textColor: prev ? prev.textColor : '#ffffff',
            selBgColor: prev ? prev.selBgColor : '#ffffff',
            selBgTrans: prev ? prev.selBgTrans : 0.1,
            selTextColor: prev ? prev.selTextColor : '#121215',
            autoDeselect: !autoDeselectFalse,
            oneClick: oneClickM,
            locked: lockedM,
            enabled: true,
            isSelected: false
        });
    }

    if (updated.length > 0) {
        icons = updated;
        if (!icons.some(i => i.id === selectedIconId)) selectedIconId = icons[0].id;
        isCodeDirty = false;
        setSyncBadge(false);
        renderTopbarPreview();
        renderBottomStrip();
        populatePropertiesForm();
        showToast('Preview & Properties berhasil disinkronkan!');
    }
}

function copyScript() {
    const code = document.getElementById('luauCodeArea').value;
    navigator.clipboard.writeText(code).then(() => {
        showToast('Script Luau berhasil di-copy!');
    });
}

function generateStudioCommand() {
    const userCode = document.getElementById('luauCodeArea').value;
    return `-- Jalankan di Command Bar Roblox Studio (View > Command Bar)
local RS = game:GetService("ReplicatedStorage")
local SPS = game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts")

if not RS:FindFirstChild("Icon") then
    local ok, objs = pcall(function() return game:GetObjects("rbxassetid://6311707237") end)
    if ok and objs and objs[1] then
        local mod = objs[1]:FindFirstChild("Icon", true) or objs[1]
        mod.Name = "Icon"
        mod.Parent = RS
        print("[TopbarPlus Maker] Module Icon berhasil dipasang ke ReplicatedStorage!")
    else
        warn("[TopbarPlus Maker] Masukkan Module Icon secara manual ke ReplicatedStorage.")
    end
end

local old = SPS:FindFirstChild("TopbarSetup")
if old then old:Destroy() end
local ls = Instance.new("LocalScript")
ls.Name = "TopbarSetup"
ls.Source = [==[${userCode}]==]
ls.Parent = SPS
print("[TopbarPlus Maker] TopbarSetup berhasil dibuat!")`;
}

function openStudioModal() {
    document.getElementById('studioCmdBox').textContent = generateStudioCommand();
    document.getElementById('studioModal').classList.add('open');
}

function closeStudioModal() {
    document.getElementById('studioModal').classList.remove('open');
}

function copyStudioCommand() {
    navigator.clipboard.writeText(generateStudioCommand()).then(() => {
        showToast('Command Bar Installer di-copy! Paste di Studio.');
    });
}

function downloadLua() {
    const code = document.getElementById('luauCodeArea').value;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TopbarSetup.client.lua';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File TopbarSetup.client.lua didownload!');
}

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(window._tTimer);
    window._tTimer = setTimeout(() => t.classList.remove('show'), 2300);
}

// Boot
renderAll();
