(() => {
  const live = ["sh4se.com", "www.sh4se.com"].includes(location.hostname);
  const endpoint = "https://sh4se-reactions.wh3at1y.workers.dev/reactions";
  const choices = new Map([
    ["🕯️", "Light a candle"], ["❤️", "Love"], ["🎉", "Celebrate"],
    ["😢", "Sad"], ["👍", "Thumbs up"], ["👎", "Thumbs down"],
    ["😄", "Happy"], ["😱", "Scared"], ["👀", "Interested"],
    ["🔥", "Fire"], ["👻", "Haunted"], ["🤯", "Exploding head"]
  ]);
  const sections = new Map();
  const refreshCooldown = 5 * 60 * 1000;
  let refreshAfter = 0;
  let editsDuringRead;
  let visitor;
  function visitorId() {
    if (!visitor) {
      visitor = localStorage.getItem("sh4se:visitor") || crypto.randomUUID();
      localStorage.setItem("sh4se:visitor", visitor);
    }
    return visitor;
  }
  async function refresh() {
    if (!live || editsDuringRead || document.hidden || Date.now() < refreshAfter) return;
    refreshAfter = Date.now() + refreshCooldown;
    // A slow read must not overwrite votes made while it was in flight.
    editsDuringRead = new Set();
    try {
      let id;
      try { id = localStorage.getItem("sh4se:visitor"); } catch {}
      const response = await fetch(endpoint, {headers: id ? { "X-Reaction-Visitor": id } : {}});
      if (!response.ok) return;
      const rows = await response.json();
      const counts = new Map(rows.map(row => [row.feature + ":" + row.emoji, row]));
      for (const sync of sections.values()) sync(counts, editsDuringRead);
    } catch {
      // Keep the last confirmed totals until the next refresh.
    } finally {
      editsDuringRead = null;
      if (!refreshAfter) refresh(); // A conflicting vote requested a fresh read.
    }
  }

  function button(text, label) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    el.title = label;
    el.setAttribute("aria-label", label);
    return el;
  }

  let pickerIndex = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  for (const heading of document.querySelectorAll("[data-reaction]")) {
    // The combat entry was renamed. Read and write its original service key
    // so existing selections and the per-visitor limit carry forward.
    const key = heading.dataset.reaction;
    const feature = key === "attacking-on-the-move" ? "blocking" : key;
    const name = heading.textContent.trim();
    const group = document.createElement("div");
    group.className = "reaction-strip";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Reactions to " + name);
    const totals = document.createElement("div");
    totals.className = "reaction-counts";
    const tools = document.createElement("div");
    tools.className = "reaction-tools";
    const trigger = button("", "Add reaction to " + name);
    trigger.className = "reaction-add";
    const picker = document.createElement("div");
    picker.popover = "auto";
    picker.id = "reaction-picker-" + pickerIndex++;
    picker.className = "reaction-picker";
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Choose a reaction for " + name);
    trigger.popoverTargetElement = picker;
    trigger.setAttribute("aria-controls", picker.id);
    const chips = new Map();
    const displayed = new Map();
    const mine = new Set();
    const limitMessage = "Two reactions per feature. Remove one to choose another.";
    const storageKey = emoji => live ? "sh4se:vote:" + feature + ":" + emoji : "reaction-preview:" + name + ":" + emoji;
    const selected = emoji => {
      if (live) return mine.has(emoji);
      try { return localStorage.getItem(storageKey(emoji)) === "1"; } catch { return false; }
    };
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    let saving;
    function renderCount(emoji, total, animate = false) {
      displayed.set(emoji, total);
      let chip = chips.get(emoji);
      if (!total && !chip) return;
      if (!total) {
        chips.delete(emoji);
        chip.disabled = true;
        if (!animate || reduceMotion.matches) chip.remove();
        else chip.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.7)", opacity: 0 }],
          { duration: 140, easing: "ease-in", fill: "forwards" }).finished.then(() => chip.remove());
        return;
      }
      if (!chip) {
        chip = option(emoji);
        chips.set(emoji, chip);
        totals.append(chip);
      }
      chip.textContent = emoji + " " + total;
      chip.setAttribute("aria-label", choices.get(emoji) + " · " + total);
      chip.setAttribute("aria-pressed", String(selected(emoji)));
      if (animate && !reduceMotion.matches) chip.animate([
        { transform: "scale(.8)" }, { transform: "scale(1.12)", offset: .65 }, { transform: "scale(1)" }
      ], { duration: 190, easing: "ease-out" });
    }

    function setVote(emoji, active, total, animate = false) {
      if (active) mine.add(emoji);
      else mine.delete(emoji);
      renderCount(emoji, total, animate);
    }

    async function toggle(emoji) {
      if (saving) return;
      picker.hidePopover();
      trigger.focus({preventScroll: true});
      status.textContent = "";
      const adding = !selected(emoji);
      if (adding && Array.from(choices.keys()).filter(selected).length >= 2) {
        status.textContent = limitMessage;
        return;
      }
      saving = emoji;
      const previous = displayed.get(emoji) || 0;
      let conflict = false;
      try {
        if (live) {
          setVote(emoji, adding, previous + (adding ? 1 : -1), true);
          const response = await fetch(endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ feature, emoji, visitor: visitorId(), active: adding })
          });
          conflict = response.status === 409;
          if (!response.ok) throw new Error();
          const {total} = await response.json();
          if (!Number.isSafeInteger(total) || total < 0) throw new Error();
          renderCount(emoji, total);
        } else {
          if (adding) localStorage.setItem(storageKey(emoji), "1");
          else localStorage.removeItem(storageKey(emoji));
          renderCount(emoji, Number(adding), true);
        }
      } catch {
        if (live) setVote(emoji, !adding, previous);
        status.textContent = conflict ? limitMessage : "Couldn’t save your reaction. Try again.";
      } finally {
        saving = null;
        editsDuringRead?.add(feature + ":" + emoji);
        if (conflict) {
          // Another tab may have changed the visitor’s selections.
          refreshAfter = 0;
          refresh();
        }
      }
    }

    function option(emoji) {
      const el = button(emoji, choices.get(emoji));
      el.setAttribute("aria-pressed", String(selected(emoji)));
      el.onclick = () => toggle(emoji);
      return el;
    }
    function positionPicker() {
      const rect = trigger.getBoundingClientRect();
      const width = picker.offsetWidth, height = picker.offsetHeight;
      const center = rect.left + rect.width / 2;
      const left = Math.max(8, Math.min(center - width / 2, document.documentElement.clientWidth - width - 8));
      picker.style.left = left + "px";
      picker.style.top = (rect.top - height - 10) + "px";
      picker.style.setProperty("--tail-x", (center - left - picker.clientLeft) + "px");
    }
    picker.addEventListener("beforetoggle", event => {
      if (event.newState === "open") picker.replaceChildren(...Array.from(choices.keys(), option));
    });
    picker.addEventListener("toggle", () => {
      if (picker.matches(":popover-open")) {
        const missingSpace = picker.offsetHeight + 18 - trigger.getBoundingClientRect().top;
        if (missingSpace > 0) window.scrollBy({ top: -missingSpace, behavior: "instant" });
        positionPicker();
        picker.classList.add("positioned");
        window.addEventListener("resize", positionPicker);
        window.addEventListener("scroll", positionPicker, true);
      } else {
        picker.classList.remove("positioned");
        window.removeEventListener("resize", positionPicker);
        window.removeEventListener("scroll", positionPicker, true);
      }
    });
    sections.set(feature, (counts, edited) => {
      for (const emoji of choices.keys()) {
        const key = feature + ":" + emoji;
        if (saving === emoji || edited.has(key)) continue;
        const row = counts.get(key);
        setVote(emoji, row?.mine, row?.total || 0);
      }
    });
    if (!live) for (const emoji of choices.keys()) renderCount(emoji, Number(selected(emoji)));
    tools.append(trigger, picker);
    group.append(totals, tools, status);
    heading.parentElement.append(group);
  }
  if (live) {
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
  }
})();
