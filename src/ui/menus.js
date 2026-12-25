// Dark Fantasy Menus, Campaign Map, Upgrades, Forge UI, Settings, Controls & Victory/Defeat
let uiOverlay = null;
let menuModal = null;
let selectedMapLevel = 1;
let confirmNewGameOpen = false;

function ensureUI() {
  if (uiOverlay) return;
  const style = document.createElement("style");
  style.textContent = `
    #af-ui {
      position: fixed; inset: 0; pointer-events: none; z-index: 20;
      font-family: Georgia, "Times New Roman", serif; color: #f6e4bc;
      text-shadow: 0 2px 8px rgba(0,0,0,0.92);
    }
    #af-ui.interactive { pointer-events: auto; }
    .af-btn {
      background: linear-gradient(180deg, rgba(38,24,28,0.88), rgba(16,11,16,0.94));
      border: 1px solid #b88a4a; color: #f7deb0; padding: 10px 22px;
      font-family: Georgia, serif; font-size: 13px; letter-spacing: 0.22em;
      text-transform: uppercase; cursor: pointer; transition: all 0.18s;
      box-shadow: inset 0 0 12px rgba(184,138,74,0.12), 0 4px 16px rgba(0,0,0,0.6);
    }
    .af-btn:hover:not(:disabled) {
      border-color: #ffd98e; color: #fff6dc;
      box-shadow: inset 0 0 18px rgba(255,204,112,0.28), 0 0 18px rgba(255,176,66,0.3);
      transform: translateY(-1px);
    }
    .af-btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .af-btn.primary {
      border-color: #e2ad5c;
      background: linear-gradient(180deg, rgba(96,42,20,0.9), rgba(42,16,12,0.95));
    }
    .af-soul-badge {
      position: fixed; top: 22px; right: 28px; z-index: 30;
      display: flex; align-items: center; gap: 10px;
      padding: 8px 16px; border: 1px solid #a97d42;
      background: rgba(14,10,16,0.82); letter-spacing: 0.18em; font-size: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.65);
    }
    .af-soul-orb {
      width: 10px; height: 10px; transform: rotate(45deg);
      background: radial-gradient(circle, #fff3b0, #e69a28);
      box-shadow: 0 0 10px #ffb732;
    }
    .af-main-menu {
      position: absolute; inset: 0; display: flex; flex-direction: column;
      justify-content: center; padding-left: 7vw;
      background: linear-gradient(90deg, rgba(8,5,10,0.84) 0%, rgba(10,7,14,0.45) 48%, rgba(0,0,0,0.12) 100%);
    }
    .af-title-top {
      font-size: clamp(42px, 5.8vw, 76px); letter-spacing: 0.28em;
      color: #f9dfa5; margin: 0; font-weight: normal;
      text-shadow: 0 4px 24px rgba(255,115,30,0.35), 0 2px 6px #000;
    }
    .af-title-sub {
      font-size: clamp(13px, 1.4vw, 18px); letter-spacing: 0.52em;
      color: #c9944c; margin: 6px 0 34px 4px;
    }
    .af-menu-list {
      display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
    }
    .af-menu-item {
      background: transparent; border: none; border-left: 2px solid transparent;
      color: #e4cfa3; font-family: Georgia, serif; font-size: 15px;
      letter-spacing: 0.28em; padding: 9px 18px; cursor: pointer;
      transition: all 0.18s; text-transform: uppercase;
    }
    .af-menu-item:hover:not(:disabled) {
      color: #fff2cc; border-left-color: #f3b85a; padding-left: 28px;
      text-shadow: 0 0 14px rgba(255,180,70,0.55);
    }
    .af-menu-item:disabled { opacity: 0.35; cursor: not-allowed; }
    .af-panel {
      position: absolute; inset: 4vh 5vw;
      background: radial-gradient(circle at top, rgba(28,18,24,0.94), rgba(10,8,13,0.96));
      border: 1px solid #9e733b; box-shadow: inset 0 0 60px rgba(0,0,0,0.85), 0 0 40px rgba(0,0,0,0.9);
      display: flex; flex-direction: column; padding: 26px 34px; overflow: hidden;
    }
    .af-panel-head {
      display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1px solid rgba(184,138,74,0.35); padding-bottom: 14px; margin-bottom: 18px;
    }
    .af-panel-title {
      font-size: 22px; letter-spacing: 0.32em; color: #f6d794; margin: 0;
    }
    .af-scroll { overflow-y: auto; flex: 1; padding-right: 8px; }
    .af-map-wrap {
      display: grid; grid-template-columns: 1.45fr 1fr; gap: 24px; height: 100%; overflow: hidden;
    }
    .af-map-nodes {
      position: relative; border: 1px solid rgba(184,138,74,0.28);
      background: radial-gradient(circle at 50% 45%, rgba(65,24,18,0.4), rgba(10,8,14,0.85));
      padding: 20px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; overflow-y: auto;
    }
    .af-node {
      border: 1px solid rgba(184,138,74,0.35); padding: 12px 14px;
      background: rgba(18,13,20,0.82); cursor: pointer; transition: all 0.18s;
      display: flex; justify-content: space-between; align-items: center;
    }
    .af-node.selected { border-color: #ffd47a; background: rgba(68,32,20,0.75); box-shadow: 0 0 18px rgba(255,170,60,0.25); }
    .af-node.locked { opacity: 0.48; cursor: not-allowed; }
    .af-node-detail {
      border: 1px solid rgba(184,138,74,0.35); padding: 20px;
      background: rgba(14,10,16,0.86); display: flex; flex-direction: column; justify-content: space-between;
    }
    .af-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 12px 14px; border-bottom: 1px solid rgba(184,138,74,0.18);
    }
    .af-forge-hud {
      position: absolute; inset: 0; pointer-events: none;
      display: flex; justify-content: space-between; align-items: stretch; padding: 32px 42px;
    }
    .af-forge-side {
      pointer-events: auto; width: 340px; background: rgba(12,9,15,0.86);
      border: 1px solid #9e733b; padding: 22px; display: flex; flex-direction: column; justify-content: space-between;
    }
    .af-evo-banner {
      position: fixed; inset: 0; pointer-events: none; display: flex;
      flex-direction: column; align-items: center; justify-content: center;
      text-align: center; z-index: 35;
    }
    .af-hud-abilities {
      position: fixed; bottom: 5.5%; left: 50%; transform: translateX(-50%);
      display: flex; gap: 12px; pointer-events: none; z-index: 15;
    }
    .af-ab-slot {
      border: 1px solid #9d7540; background: rgba(12,9,15,0.82);
      padding: 6px 12px; min-width: 110px; text-align: center; font-size: 10px;
      letter-spacing: 0.14em;
    }
    .af-ab-slot.ready { border-color: #ffd780; box-shadow: 0 0 12px rgba(255,195,80,0.3); }
    .af-modal {
      position: fixed; inset: 0; background: rgba(5,3,8,0.82); z-index: 50;
      display: flex; align-items: center; justify-content: center; pointer-events: auto;
    }
    .af-modal-box {
      width: min(460px, 90vw); background: #130e16; border: 1px solid #c9944c;
      padding: 26px; text-align: center; box-shadow: 0 0 40px #000;
    }
  `;
  document.head.appendChild(style);

  uiOverlay = document.createElement("div");
  uiOverlay.id = "af-ui";
  document.body.appendChild(uiOverlay);
}

function updateSoulBadge() {
  let badge = document.getElementById("af-soul-badge");
  if (!badge) {
    badge = document.createElement("div");
    badge.id = "af-soul-badge";
    badge.className = "af-soul-badge";
    document.body.appendChild(badge);
  }
  badge.innerHTML = `<span class="af-soul-orb"></span><span>${saveData.souls} SOULS</span>${
    saveData.ngPlus > 0 ? `<span style="color:#ff9e5e;margin-left:8px;">NG+${saveData.ngPlus}</span>` : ""
  }`;
  badge.style.display = state === "forge" && forgeAnim.active ? "none" : "flex";
}

function setHUDVisible(visible) {
  const mainEl = document.querySelector("main");
  if (mainEl) mainEl.style.display = visible ? "block" : "none";
  const abHud = document.getElementById("af-hud-abilities");
  if (abHud) abHud.style.display = visible && state === "play" ? "flex" : "none";
}

function updateCombatAbilityHUD() {
  let el = document.getElementById("af-hud-abilities");
  if (!el) {
    el = document.createElement("div");
    el.id = "af-hud-abilities";
    el.className = "af-hud-abilities";
    document.body.appendChild(el);
  }
  if (state !== "play") {
    el.style.display = "none";
    return;
  }
  el.style.display = "flex";
  const ab = getEquippedAbility();
  const eReady = specialCooldown <= 0;
  const qReady = magicEnergy >= 100 && ultimateCooldown <= 0;
  const fActive = awakenedTime > 0;
  const fReady = !fActive && awakenedCooldown <= 0 && magicEnergy >= 50;

  el.innerHTML = `
    <div class="af-ab-slot ${eReady ? "ready" : ""}">
      <div style="color:#f4c978;">[E] ${ab.name.toUpperCase()}</div>
      <div style="color:#bbb;margin-top:2px;">${eReady ? "READY" : specialCooldown.toFixed(1) + "s"}</div>
    </div>
    <div class="af-ab-slot ${qReady ? "ready" : ""}">
      <div style="color:#8ae6ff;">[Q] ULTIMATE</div>
      <div style="color:#bbb;margin-top:2px;">${
        ultimateCooldown > 0
          ? ultimateCooldown.toFixed(1) + "s"
          : magicEnergy >= 100
            ? "READY"
            : Math.floor(magicEnergy) + "% ENERGY"
      }</div>
    </div>
    <div class="af-ab-slot ${fActive || fReady ? "ready" : ""}">
      <div style="color:#ffae52;">[F] AWAKEN</div>
      <div style="color:#bbb;margin-top:2px;">${
        fActive
          ? "ACTIVE " + awakenedTime.toFixed(1) + "s"
          : awakenedCooldown > 0
            ? awakenedCooldown.toFixed(1) + "s"
            : magicEnergy >= 50
              ? "READY (50%)"
              : Math.floor(magicEnergy) + "/50%"
      }</div>
    </div>
  `;
}

function showScreen(screenName) {
  ensureUI();
  updateSoulBadge();
  uiOverlay.innerHTML = "";
  uiOverlay.classList.toggle("interactive", !["ready", "play", "finish"].includes(screenName));
  setHUDVisible(["ready", "play", "pause", "finish"].includes(screenName));

  if (screenName === "menu") renderMainMenu();
  else if (screenName === "map") renderLevelSelect();
  else if (screenName === "forge") renderForgeUI();
  else if (screenName === "upgrades") renderUpgradesUI();
  else if (screenName === "settings") renderSettingsUI();
  else if (screenName === "controls") renderControlsUI();
}

function renderMainMenu() {
  const canContinue = hasSavedProgress();
  const sword = getSwordConfig();
  uiOverlay.innerHTML = `
    <div class="af-main-menu">
      <h1 class="af-title-top">ASHFALL</h1>
      <div class="af-title-sub">REIGN OF DEMONS</div>
      <div class="af-menu-list">
        <button class="af-menu-item" id="btn-continue" ${canContinue ? "" : "disabled"}>Continue</button>
        <button class="af-menu-item" id="btn-newgame">New Game</button>
        <button class="af-menu-item" id="btn-levels">Level Selection</button>
        <button class="af-menu-item" id="btn-forge">Sword Forge</button>
        <button class="af-menu-item" id="btn-upgrades">Character Upgrades</button>
        ${
          saveData.campaignCompleted
            ? `<button class="af-menu-item" id="btn-ngplus" style="color:#ffae5c;">Enter New Game Plus (Tier ${saveData.ngPlus + 1})</button>`
            : ""
        }
        <button class="af-menu-item" id="btn-settings">Settings</button>
        <button class="af-menu-item" id="btn-controls">Controls</button>
      </div>
      <div style="margin-top:28px;font-size:11px;letter-spacing:0.2em;color:#a88f64;">
        EQUIPPED: ${sword.name.toUpperCase()} (${sword.damage} DMG) · HIGHEST LEVEL: ${saveData.highestUnlockedLevel}/10
      </div>
    </div>
  `;

  document.getElementById("btn-continue").onclick = () => {
    startCampaignLevel(saveData.highestUnlockedLevel);
  };
  document.getElementById("btn-newgame").onclick = () => {
    if (hasSavedProgress()) {
      openNewGameConfirm();
    } else {
      resetSaveData();
      startCampaignLevel(1);
    }
  };
  document.getElementById("btn-levels").onclick = () => {
    selectedMapLevel = saveData.highestUnlockedLevel;
    enterMode("map");
  };
  document.getElementById("btn-forge").onclick = () => enterMode("forge");
  document.getElementById("btn-upgrades").onclick = () => enterMode("upgrades");
  document.getElementById("btn-settings").onclick = () => enterMode("settings");
  document.getElementById("btn-controls").onclick = () => enterMode("controls");
  const ngBtn = document.getElementById("btn-ngplus");
  if (ngBtn) {
    ngBtn.onclick = () => {
      saveData.ngPlus += 1;
      saveData.highestUnlockedLevel = 1;
      saveData.completedLevels = [];
      saveGame();
      selectedMapLevel = 1;
      enterMode("map");
    };
  }
}

function openNewGameConfirm() {
  const modal = document.createElement("div");
  modal.className = "af-modal";
  modal.innerHTML = `
    <div class="af-modal-box">
      <h3 style="letter-spacing:0.24em;color:#f6d794;margin-top:0;">BEGIN ANEW?</h3>
      <p style="font-size:13px;line-height:1.6;color:#cbbba0;">
        Starting a New Game will permanently erase your Demon Souls, Sword Evolutions,
        Character Upgrades, and Campaign Progress.
      </p>
      <div style="display:flex;gap:12px;justify-content:center;margin-top:20px;">
        <button class="af-btn primary" id="confirm-ng-yes">Erase &amp; Start</button>
        <button class="af-btn" id="confirm-ng-no">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  document.getElementById("confirm-ng-yes").onclick = () => {
    modal.remove();
    resetSaveData();
    if (typeof hero !== "undefined") applySwordToFighter(hero, 1, 0);
    startCampaignLevel(1);
  };
  document.getElementById("confirm-ng-no").onclick = () => modal.remove();
}

function renderLevelSelect() {
  const cfg = getLevelConfig(selectedMapLevel);
  const unlocked = selectedMapLevel <= saveData.highestUnlockedLevel;
  const completed = saveData.completedLevels.includes(selectedMapLevel);
  const best = saveData.bestTimes[selectedMapLevel];
  const expectedReward = completed ? Math.round(cfg.reward * 0.4) : cfg.reward;

  uiOverlay.innerHTML = `
    <div class="af-panel">
      <div class="af-panel-head">
        <h2 class="af-panel-title">CAMPAIGN MAP · TEN REALMS</h2>
        <button class="af-btn" id="map-back">Back to Menu</button>
      </div>
      <div class="af-map-wrap">
        <div class="af-map-nodes">
          ${LEVELS.map((l) => {
            const isUnlocked = l.id <= saveData.highestUnlockedLevel;
            const isDone = saveData.completedLevels.includes(l.id);
            const isCurrent = l.id === saveData.highestUnlockedLevel && !isDone;
            const icon = isDone ? "✦" : isCurrent ? "◈" : isUnlocked ? "◇" : "🔒";
            const color = isDone ? "#ffd466" : isCurrent ? "#ff8844" : isUnlocked ? "#d8c49a" : "#777";
            return `
              <div class="af-node ${selectedMapLevel === l.id ? "selected" : ""} ${!isUnlocked ? "locked" : ""}" data-lvl="${l.id}">
                <div>
                  <div style="font-size:10px;letter-spacing:0.2em;color:#a98b5b;">LEVEL ${l.id} · ${l.environment.toUpperCase()}</div>
                  <div style="font-size:14px;margin-top:3px;color:#f7e4bc;">${l.name}</div>
                </div>
                <div style="font-size:18px;color:${color};">${icon}</div>
              </div>
            `;
          }).join("")}
        </div>
        <div class="af-node-detail">
          <div>
            <div style="font-size:11px;letter-spacing:0.25em;color:#c9944c;">LEVEL ${cfg.id} · ${cfg.environment.toUpperCase()}</div>
            <h3 style="font-size:22px;letter-spacing:0.16em;margin:8px 0;color:#ffe2a3;">${cfg.name}</h3>
            <p style="font-size:13px;line-height:1.55;color:#cbbba0;margin-bottom:16px;">${cfg.description}</p>
            <div class="af-row"><span>Difficulty</span><span>${cfg.difficulty}</span></div>
            <div class="af-row"><span>Demon HP</span><span>${cfg.hp}</span></div>
            <div class="af-row"><span>Abilities</span><span style="text-align:right;max-width:58%;">${cfg.abilitiesText}</span></div>
            <div class="af-row"><span>Reward</span><span style="color:#ffd466;">${expectedReward} Souls ${completed ? "(Replay 40%)" : "(First Clear)"}</span></div>
            <div class="af-row"><span>Recommended Sword</span><span>Lv.${cfg.recommendedSword} (${SWORDS[cfg.recommendedSword - 1].name})</span></div>
            <div class="af-row"><span>Best Time</span><span>${best ? best.toFixed(1) + "s" : "—"}</span></div>
          </div>
          <div style="margin-top:16px;display:flex;gap:12px;">
            <button class="af-btn primary" id="map-enter" style="flex:1;" ${unlocked ? "" : "disabled"}>
              ${unlocked ? "Enter Battle" : "Locked — Defeat Previous Boss"}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("map-back").onclick = () => enterMode("menu");
  document.querySelectorAll(".af-node").forEach((n) => {
    n.onclick = () => {
      selectedMapLevel = Number(n.dataset.lvl);
      renderLevelSelect();
    };
  });
  const enterBtn = document.getElementById("map-enter");
  if (enterBtn && unlocked) {
    enterBtn.onclick = () => startCampaignLevel(selectedMapLevel);
  }
}

function renderForgeUI() {
  ensureUI();
  updateSoulBadge();
  const cur = getSwordConfig();
  const next = getNextSwordConfig();
  const canEnhance = saveData.swordLevel >= 10 && (saveData.campaignCompleted || saveData.ngPlus > 0);
  const enhCost = getSwordEnhanceCost();

  if (forgeAnim.active) {
    const showReveal = forgeAnim.swapped && forgeAnim.newSword;
    uiOverlay.innerHTML = `
      <div class="af-evo-banner">
        ${
          showReveal
            ? `
            <div style="font-size:13px;letter-spacing:0.45em;color:#d9a95b;">SWORD EVOLVED</div>
            <div style="font-size:44px;letter-spacing:0.24em;color:#fff0c2;margin:10px 0;">${forgeAnim.newSword.name.toUpperCase()}</div>
            <div style="font-size:18px;letter-spacing:0.25em;color:#ffd066;">DAMAGE ${forgeAnim.prevDamage} → ${forgeAnim.newSword.damage}</div>
            <div style="font-size:14px;letter-spacing:0.28em;color:#8ae6ff;margin-top:12px;">${forgeAnim.newSword.abilityName.toUpperCase()} UNLOCKED</div>
          `
            : `<div style="font-size:14px;letter-spacing:0.4em;color:#ffd584;margin-top:44vh;">CHANNELING DEMON SOULS...</div>`
        }
        <button class="af-btn" id="forge-skip" style="pointer-events:auto;margin-top:34px;">Skip Sequence</button>
      </div>
    `;
    document.getElementById("forge-skip").onclick = skipForgeEvolution;
    return;
  }

  uiOverlay.innerHTML = `
    <div class="af-forge-hud">
      <div class="af-forge-side">
        <div>
          <div style="font-size:11px;letter-spacing:0.28em;color:#c9944c;">SWORD FORGE · DRAG TO ROTATE</div>
          <h2 style="font-size:22px;letter-spacing:0.2em;color:#ffe4a8;margin:8px 0;">${cur.name.toUpperCase()}${cur.enhance > 0 ? " +" + cur.enhance : ""}</h2>
          <p style="font-size:12px;line-height:1.5;color:#cbbba0;">${cur.appearance}</p>
          <div class="af-row"><span>Level</span><span>${cur.level} / 10</span></div>
          <div class="af-row"><span>Attack Damage</span><span style="color:#ffd466;">${cur.damage}</span></div>
          <div class="af-row"><span>Special Power</span><span style="color:#8ae6ff;">${cur.abilityName}</span></div>
        </div>
        <div>
          <div style="font-size:11px;letter-spacing:0.22em;color:#c9944c;margin-bottom:8px;">EQUIPPED SPECIAL (KEY E)</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">
            ${saveData.unlockedAbilities
              .map((id) => {
                const ab = ABILITY_DEFS[id];
                const active = saveData.equippedAbility === id;
                return `<button class="af-btn" data-equip="${id}" style="padding:6px 10px;font-size:10px;${active ? "border-color:#8ae6ff;color:#8ae6ff;" : ""}">${ab.name}</button>`;
              })
              .join("")}
          </div>
          <button class="af-btn" id="forge-back" style="width:100%;">Return to Menu</button>
        </div>
      </div>

      <div class="af-forge-side">
        ${
          next
            ? `
            <div>
              <div style="font-size:11px;letter-spacing:0.28em;color:#c9944c;">NEXT EVOLUTION</div>
              <h2 style="font-size:22px;letter-spacing:0.2em;color:#ffd98e;margin:8px 0;">${next.name.toUpperCase()}</h2>
              <p style="font-size:12px;line-height:1.5;color:#cbbba0;">${next.appearance}</p>
              <div class="af-row"><span>Damage</span><span>${cur.damage} → <b style="color:#ffd466;">${next.damage}</b></span></div>
              <div class="af-row"><span>Unlocks</span><span style="color:#8ae6ff;">${next.abilityName}</span></div>
              <div class="af-row"><span>Evolution Cost</span><span style="color:#ffd466;">${next.cost} Souls</span></div>
            </div>
            <button class="af-btn primary" id="forge-upgrade" style="width:100%;" ${saveData.souls >= next.cost ? "" : "disabled"}>
              Forge Evolution (${next.cost} Souls)
            </button>
          `
            : `
            <div>
              <div style="font-size:11px;letter-spacing:0.28em;color:#ffd466;">PINNACLE REACHED</div>
              <h2 style="font-size:22px;letter-spacing:0.2em;color:#fff0c2;margin:8px 0;">GOD SLAYER</h2>
              <p style="font-size:12px;line-height:1.55;color:#cbbba0;">
                The ultimate blade has been forged.
                ${canEnhance ? "In New Game Plus, you may temper it further with Legendary Enhancements." : "Defeat Ragnaroth in Level 10 to unlock Legendary Enhancement."}
              </p>
              ${
                canEnhance
                  ? `<div class="af-row"><span>Next Temper</span><span>+${cur.enhance + 1} (${Math.round(cur.baseDamage * (cur.enhance + 1) * 0.08)} bonus)</span></div>
                     <div class="af-row"><span>Cost</span><span style="color:#ffd466;">${enhCost} Souls</span></div>`
                  : ""
              }
            </div>
            ${
              canEnhance
                ? `<button class="af-btn primary" id="forge-enhance" style="width:100%;" ${saveData.souls >= enhCost ? "" : "disabled"}>Temper Blade (${enhCost} Souls)</button>`
                : ""
            }
          `
        }
      </div>
    </div>
  `;

  document.getElementById("forge-back").onclick = () => enterMode("menu");
  document.querySelectorAll("[data-equip]").forEach((b) => {
    b.onclick = () => {
      equipAbility(b.dataset.equip);
      renderForgeUI();
    };
  });
  const upBtn = document.getElementById("forge-upgrade");
  if (upBtn) {
    upBtn.onclick = () => {
      const res = purchaseSwordUpgrade();
      if (res.ok) startForgeEvolution(res.prevDamage, res.newSword);
    };
  }
  const enhBtn = document.getElementById("forge-enhance");
  if (enhBtn) {
    enhBtn.onclick = () => {
      const res = purchaseSwordEnhance();
      if (res.ok) startForgeEvolution(res.prevDamage, res.newSword);
    };
  }
}

function renderUpgradesUI() {
  uiOverlay.innerHTML = `
    <div class="af-panel">
      <div class="af-panel-head">
        <h2 class="af-panel-title">CHARACTER UPGRADES</h2>
        <button class="af-btn" id="upg-back">Back to Menu</button>
      </div>
      <div class="af-scroll">
        ${UPGRADE_DEFS.map((d) => {
          const rank = saveData.upgrades[d.key] || 0;
          const maxed = rank >= d.maxRank;
          const cost = getUpgradeCost(d, rank);
          const curVal = d.format(d.getValue(rank));
          const nextVal = maxed ? "MAX" : d.format(d.getValue(rank + 1));
          const canBuy = !maxed && saveData.souls >= cost;
          return `
            <div class="af-row">
              <div style="max-width:52%;">
                <div style="font-size:14px;letter-spacing:0.2em;color:#f6d794;">${d.name} · RANK ${rank}/${d.maxRank}</div>
                <div style="font-size:12px;color:#b8a78a;margin-top:4px;">${d.desc}</div>
              </div>
              <div style="display:flex;align-items:center;gap:18px;">
                <div style="text-align:right;font-size:13px;">
                  <span>${curVal}</span> → <span style="color:#ffd466;">${nextVal}</span>
                  <div style="font-size:11px;color:#9d8864;">${maxed ? "MAXED" : `Cost: ${cost} Souls (Left: ${Math.max(0, saveData.souls - cost)})`}</div>
                </div>
                <button class="af-btn primary" data-upg="${d.key}" ${canBuy ? "" : "disabled"}>
                  ${maxed ? "MAX" : "Upgrade"}
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
  document.getElementById("upg-back").onclick = () => enterMode("menu");
  document.querySelectorAll("[data-upg]").forEach((btn) => {
    btn.onclick = () => {
      const res = purchaseCharacterUpgrade(btn.dataset.upg);
      if (res.ok) {
        sound(220, 0.25);
        updateSoulBadge();
        renderUpgradesUI();
      }
    };
  });
}

function renderSettingsUI() {
  const s = saveData.settings;
  uiOverlay.innerHTML = `
    <div class="af-panel">
      <div class="af-panel-head">
        <h2 class="af-panel-title">SETTINGS</h2>
        <button class="af-btn" id="set-back">Back to Menu</button>
      </div>
      <div class="af-scroll">
        <div class="af-row">
          <span>Graphics Quality</span>
          <div style="display:flex;gap:8px;">
            ${["Low", "Medium", "High"]
              .map(
                (lbl, idx) =>
                  `<button class="af-btn ${s.quality === idx ? "primary" : ""}" data-q="${idx}">${lbl}</button>`,
              )
              .join("")}
          </div>
        </div>
        <div class="af-row">
          <span>Audio Synthesis</span>
          <button class="af-btn ${s.sound ? "primary" : ""}" id="set-sound">${s.sound ? "Enabled" : "Muted"}</button>
        </div>
        <div class="af-row">
          <span>Camera Shake</span>
          <button class="af-btn ${s.cameraShake ? "primary" : ""}" id="set-shake">${s.cameraShake ? "Enabled" : "Disabled"}</button>
        </div>
        ${
          saveData.campaignCompleted || saveData.ngPlus > 0
            ? `
          <div class="af-row">
            <span>New Game Plus Cosmetic Armor Aura</span>
            <div style="display:flex;gap:8px;">
              ${["none", "ember", "void", "celestial"]
                .map(
                  (a) =>
                    `<button class="af-btn ${saveData.cosmeticAura === a ? "primary" : ""}" data-aura="${a}">${a.toUpperCase()}</button>`,
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }
      </div>
    </div>
  `;
  document.getElementById("set-back").onclick = () => enterMode("menu");
  document.querySelectorAll("[data-q]").forEach((b) => {
    b.onclick = () => {
      saveData.settings.quality = Number(b.dataset.q);
      quality = saveData.settings.quality;
      onresize();
      saveGame();
      renderSettingsUI();
    };
  });
  document.getElementById("set-sound").onclick = () => {
    saveData.settings.sound = !saveData.settings.sound;
    saveGame();
    renderSettingsUI();
  };
  document.getElementById("set-shake").onclick = () => {
    saveData.settings.cameraShake = !saveData.settings.cameraShake;
    saveGame();
    renderSettingsUI();
  };
  document.querySelectorAll("[data-aura]").forEach((b) => {
    b.onclick = () => {
      saveData.cosmeticAura = b.dataset.aura;
      saveGame();
      renderSettingsUI();
    };
  });
}

function renderControlsUI() {
  const rows = [
    ["Move", "W / A / S / D"],
    ["Sprint", "Hold Shift"],
    ["Light Attack Combo (3-Hit)", "Left Click or J"],
    ["Heavy Attack", "Right Click"],
    ["Leap Overhead Strike", "K"],
    ["Dodge Roll", "Space"],
    ["Jump", "C"],
    ["Toggle Target Lock-On", "Tab / V / Middle Mouse"],
    ["Equipped Special Ability", "E"],
    ["Ultimate Ability (100% Energy)", "Q"],
    ["Awakened Form (50% Energy)", "F"],
    ["Pause / Resume", "P"],
    ["Graphics Quality", "1 (Low) / 2 (Med) / 3 (High)"],
  ];
  uiOverlay.innerHTML = `
    <div class="af-panel">
      <div class="af-panel-head">
        <h2 class="af-panel-title">COMBAT CONTROLS</h2>
        <button class="af-btn" id="ctrl-back">Back to Menu</button>
      </div>
      <div class="af-scroll">
        ${rows
          .map(
            ([a, b]) =>
              `<div class="af-row"><span>${a}</span><span style="color:#ffd466;letter-spacing:0.15em;">${b}</span></div>`,
          )
          .join("")}
      </div>
    </div>
  `;
  document.getElementById("ctrl-back").onclick = () => enterMode("menu");
}

function showVictoryMenu(levelCfg, rewardInfo) {
  ensureUI();
  updateSoulBadge();
  uiOverlay.classList.add("interactive");
  setHUDVisible(false);
  const nextId = levelCfg.id < 10 ? levelCfg.id + 1 : null;

  uiOverlay.innerHTML = `
    <div class="af-panel" style="inset: 7vh 14vw;">
      <div class="af-panel-head">
        <h2 class="af-panel-title" style="color:#ffe299;">DEMON VANQUISHED</h2>
        <span style="letter-spacing:0.2em;color:#d9a95b;">LEVEL ${levelCfg.id} COMPLETED</span>
      </div>
      <div class="af-scroll">
        <div class="af-row"><span>Demon Defeated</span><span style="color:#ffe299;">${levelCfg.name}</span></div>
        <div class="af-row"><span>Battle Duration</span><span>${battleStats.duration.toFixed(1)}s</span></div>
        <div class="af-row"><span>Damage Dealt / Received</span><span>${battleStats.damageDealt} / ${battleStats.damageTaken}</span></div>
        <div class="af-row"><span>Base Souls Earned</span><span style="color:#ffd466;">+${rewardInfo.baseSouls} Souls</span></div>
        ${rewardInfo.bonuses
          .map(
            (b) =>
              `<div class="af-row"><span>Bonus: ${b.label}</span><span style="color:#8ae6ff;">+${b.amount} Souls</span></div>`,
          )
          .join("")}
        <div class="af-row" style="font-size:16px;"><span>Total Souls Earned</span><span style="color:#ffd466;">+${rewardInfo.totalSouls} Souls</span></div>
        ${
          rewardInfo.nextUnlocked
            ? `<div class="af-row"><span>Unlocked</span><span style="color:#8ae6ff;">Level ${rewardInfo.nextUnlocked} — ${LEVELS[rewardInfo.nextUnlocked - 1].name}</span></div>`
            : ""
        }
        ${
          rewardInfo.unlockedNGPlus
            ? `<div class="af-row"><span>Campaign Complete</span><span style="color:#ff9e5e;">NEW GAME PLUS UNLOCKED!</span></div>`
            : ""
        }
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
        ${nextId ? `<button class="af-btn primary" id="vic-next">Next Level</button>` : ""}
        <button class="af-btn" id="vic-forge">Upgrade Sword</button>
        <button class="af-btn" id="vic-upg">Character Upgrades</button>
        <button class="af-btn" id="vic-replay">Replay Level</button>
        <button class="af-btn" id="vic-menu">Main Menu</button>
      </div>
    </div>
  `;

  if (nextId) {
    document.getElementById("vic-next").onclick = () => startCampaignLevel(nextId);
  }
  document.getElementById("vic-forge").onclick = () => enterMode("forge");
  document.getElementById("vic-upg").onclick = () => enterMode("upgrades");
  document.getElementById("vic-replay").onclick = () => startCampaignLevel(levelCfg.id);
  document.getElementById("vic-menu").onclick = () => enterMode("menu");
}

function showDefeatMenu(levelCfg) {
  ensureUI();
  updateSoulBadge();
  uiOverlay.classList.add("interactive");
  setHUDVisible(false);

  uiOverlay.innerHTML = `
    <div class="af-panel" style="inset: 14vh 18vw;">
      <div class="af-panel-head">
        <h2 class="af-panel-title" style="color:#ff7b6b;">FALLEN IN BATTLE</h2>
        <span style="letter-spacing:0.2em;color:#a98b5b;">LEVEL ${levelCfg.id}</span>
      </div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;text-align:center;">
        <p style="font-size:15px;line-height:1.7;color:#d6c6a8;">
          ${levelCfg.name} prevailed. Your permanent upgrades and Demon Souls remain intact.
          Forge stronger steel or train your attributes before returning.
        </p>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">
        <button class="af-btn primary" id="def-retry">Retry</button>
        <button class="af-btn" id="def-forge">Sword Forge</button>
        <button class="af-btn" id="def-upg">Character Upgrades</button>
        <button class="af-btn" id="def-map">Level Selection</button>
        <button class="af-btn" id="def-menu">Main Menu</button>
      </div>
    </div>
  `;

  document.getElementById("def-retry").onclick = () => startCampaignLevel(levelCfg.id);
  document.getElementById("def-forge").onclick = () => enterMode("forge");
  document.getElementById("def-upg").onclick = () => enterMode("upgrades");
  document.getElementById("def-map").onclick = () => enterMode("map");
  document.getElementById("def-menu").onclick = () => enterMode("menu");
}
