(function () {
  "use strict";

  var root = document.documentElement;
  var messages = window.CXSL_MESSAGES || {};
  var options = window.CXSL_OPTIONS || {};
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var dialogOpeners = new WeakMap();
  var toastTimer = 0;
  var toastClearTimer = 0;

  function all(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function format(template, values) {
    if (typeof template !== "string") return "";
    var replacements = Array.prototype.slice.call(arguments, 1);
    if (replacements.length === 1 && Array.isArray(values)) replacements = values;
    return template.replace(/\{(\d+)\}/g, function (token, index) {
      return replacements[index] === undefined ? token : String(replacements[index]);
    });
  }

  function message(name) {
    return format.apply(null, [messages[name]].concat(Array.prototype.slice.call(arguments, 1)));
  }

  var storage = {
    get: function (key) {
      try {
        return window.localStorage.getItem(key);
      } catch (_) {
        return null;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch (_) {
        return false;
      }
    },
    remove: function (key) {
      try {
        window.localStorage.removeItem(key);
      } catch (_) {
        // Storage may be blocked; the in-memory preference still works.
      }
    }
  };

  function parseJSON(value, fallback) {
    if (!value) return fallback;
    try {
      return JSON.parse(value);
    } catch (_) {
      return fallback;
    }
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function numberValue(value, fallback) {
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function focusElement(element) {
    if (!element || !element.isConnected || typeof element.focus !== "function") return;
    try {
      element.focus({ preventScroll: true });
    } catch (_) {
      element.focus();
    }
  }

  function visibleFocusable(container) {
    if (!container) return [];
    var selector = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex='-1'])";
    return all(selector, container).filter(function (element) {
      return !element.hidden && element.getAttribute("aria-hidden") !== "true" && element.getClientRects().length > 0;
    });
  }

  function toast(text) {
    if (!text) return;
    var element = document.querySelector("[data-toast]");
    if (!element) return;
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastClearTimer);
    element.textContent = String(text);
    element.classList.add("is-visible");
    toastTimer = window.setTimeout(function () {
      element.classList.remove("is-visible");
      toastClearTimer = window.setTimeout(function () {
        if (!element.classList.contains("is-visible")) element.textContent = "";
      }, 220);
    }, 2800);
  }

  function contentHash(value) {
    var text = String(value || "");
    var first = 2166136261;
    var second = 2246822519;
    for (var index = 0; index < text.length; index += 1) {
      var code = text.charCodeAt(index);
      first = Math.imul(first ^ code, 16777619);
      second = Math.imul(second ^ code, 3266489917);
    }
    return text.length.toString(36) + "-" + (first >>> 0).toString(36) + "-" + (second >>> 0).toString(36);
  }

  function initAnnouncement() {
    all("[data-announcement]").forEach(function (announcement) {
      var dismiss = announcement.querySelector("[data-dismiss-announcement]");
      if (!dismiss) {
        announcement.hidden = false;
        return;
      }
      var content = announcement.getAttribute("data-announcement-key") || announcement.textContent.trim();
      var key = "cxsl-announcement:" + contentHash(content);
      announcement.hidden = storage.get(key) === "dismissed";
      dismiss.addEventListener("click", function () {
        storage.set(key, "dismissed");
        announcement.hidden = true;
        toast(message("dismissed"));
        var nextTarget = document.querySelector(".site-header .brand");
        focusElement(nextTarget);
      });
    });
  }

  function initTheme() {
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var choices = ["system", "light", "dark"];
    var saved = storage.get("cxsl-theme");
    var preference = root.dataset.themePreference || saved || root.dataset.defaultTheme || "system";
    if (choices.indexOf(preference) === -1) preference = "system";

    function labelFor(value) {
      if (value === "dark") return message("themeDark");
      if (value === "light") return message("themeLight");
      return message("themeSystem");
    }

    function updateControls() {
      all("[data-theme-choice]").forEach(function (button) {
        var selected = button.getAttribute("data-theme-choice") === preference;
        button.setAttribute("aria-pressed", String(selected));
        button.classList.toggle("is-active", selected);
      });
    }

    function apply(value, persist, announce) {
      preference = choices.indexOf(value) === -1 ? "system" : value;
      var dark = preference === "dark" || (preference === "system" && media.matches);
      root.dataset.theme = dark ? "dark" : "light";
      root.dataset.themePreference = preference;
      if (persist) storage.set("cxsl-theme", preference);
      updateControls();
      if (announce) toast(message("themeChanged", labelFor(preference)));
    }

    apply(preference, false, false);

    all("[data-theme-choice]").forEach(function (button) {
      button.addEventListener("click", function () {
        apply(button.getAttribute("data-theme-choice"), true, true);
        var details = button.closest("details");
        if (details) {
          details.open = false;
          focusElement(details.querySelector("summary"));
        }
      });
    });

    function systemChanged() {
      if (preference === "system") apply("system", false, false);
    }

    if (typeof media.addEventListener === "function") media.addEventListener("change", systemChanged);
    else if (typeof media.addListener === "function") media.addListener(systemChanged);

    window.addEventListener("storage", function (event) {
      if (event.key === "cxsl-theme" && choices.indexOf(event.newValue) !== -1) {
        apply(event.newValue, false, false);
      }
    });
  }

  function initDetailsMenus() {
    var menus = all(".theme-menu, [data-user-menu]");
    menus.forEach(function (menu) {
      var summary = menu.querySelector("summary");
      var panel = menu.querySelector(".dropdown-menu");
      if (!summary || !panel) return;
      summary.setAttribute("aria-expanded", String(menu.open));

      menu.addEventListener("toggle", function () {
        summary.setAttribute("aria-expanded", String(menu.open));
      });

      summary.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menu.open) {
          event.preventDefault();
          menu.open = false;
          focusElement(summary);
          return;
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        menu.open = true;
        var items = visibleFocusable(panel);
        window.requestAnimationFrame(function () {
          focusElement(event.key === "ArrowUp" ? items[items.length - 1] : items[0]);
        });
      });

      panel.addEventListener("keydown", function (event) {
        var items = visibleFocusable(panel);
        var current = items.indexOf(document.activeElement);
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          menu.open = false;
          focusElement(summary);
          return;
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].indexOf(event.key) === -1 || !items.length) return;
        event.preventDefault();
        var next = 0;
        if (event.key === "ArrowDown") next = (current + 1 + items.length) % items.length;
        if (event.key === "ArrowUp") next = (current - 1 + items.length) % items.length;
        if (event.key === "End") next = items.length - 1;
        focusElement(items[next]);
      });
    });

    document.addEventListener("pointerdown", function (event) {
      menus.forEach(function (menu) {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
      });
    });
  }

  function initMobileMenu() {
    var drawer = document.querySelector("[data-mobile-menu]");
    var openButton = document.querySelector("[data-mobile-menu-open]");
    if (!drawer || !openButton) return;
    var panel = drawer.querySelector(".mobile-drawer-panel") || drawer;
    var opener = null;

    function close(restoreFocus, announce) {
      if (drawer.hidden) return;
      drawer.hidden = true;
      document.body.classList.remove("menu-open");
      openButton.setAttribute("aria-expanded", "false");
      if (announce) toast(message("menuClosed"));
      if (restoreFocus) focusElement(opener || openButton);
      opener = null;
    }

    function open() {
      if (!drawer.hidden) return;
      opener = document.activeElement;
      drawer.hidden = false;
      document.body.classList.add("menu-open");
      openButton.setAttribute("aria-expanded", "true");
      var items = visibleFocusable(panel);
      focusElement(items[0]);
      toast(message("menuOpen"));
    }

    openButton.addEventListener("click", open);
    all("[data-mobile-menu-close]", drawer).forEach(function (button) {
      button.addEventListener("click", function () {
        close(true, true);
      });
    });
    all("nav a[href]", drawer).forEach(function (link) {
      link.addEventListener("click", function () {
        close(false, false);
      });
    });

    drawer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true, true);
        return;
      }
      if (event.key !== "Tab") return;
      var items = visibleFocusable(panel);
      if (!items.length) {
        event.preventDefault();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        focusElement(last);
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        focusElement(first);
      }
    });

    var desktop = window.matchMedia("(min-width: 64rem)");
    function viewportChanged(event) {
      if (event.matches) close(false, false);
    }
    if (typeof desktop.addEventListener === "function") desktop.addEventListener("change", viewportChanged);
    else if (typeof desktop.addListener === "function") desktop.addListener(viewportChanged);
  }

  function controlledSubmenu(button) {
    var item = button.closest("li");
    var local = item && item.querySelector(":scope > .submenu");
    if (local) return local;
    var id = button.getAttribute("aria-controls");
    return id ? document.getElementById(id) : null;
  }

  function setSubmenu(button, expanded) {
    var submenu = controlledSubmenu(button);
    button.setAttribute("aria-expanded", String(expanded));
    if (submenu) submenu.hidden = !expanded;
  }

  function initSubmenusAndCurrentLinks() {
    var toggles = all("[data-submenu-toggle]");
    toggles.forEach(function (button) {
      setSubmenu(button, button.getAttribute("aria-expanded") === "true");
      button.addEventListener("click", function () {
        setSubmenu(button, button.getAttribute("aria-expanded") !== "true");
      });
      var item = button.closest("li");
      if (!item) return;
      item.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || button.getAttribute("aria-expanded") !== "true") return;
        event.preventDefault();
        event.stopPropagation();
        setSubmenu(button, false);
        focusElement(button);
      });
    });

    document.addEventListener("pointerdown", function (event) {
      if (event.target.closest(".desktop-nav")) return;
      toggles.forEach(function (button) {
        if (button.closest(".desktop-nav")) setSubmenu(button, false);
      });
    });

    var currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
    all("[data-menu-link]").forEach(function (link) {
      var raw = link.getAttribute("data-menu-link") || link.getAttribute("href") || "";
      var url;
      try {
        url = new URL(raw, window.location.origin);
      } catch (_) {
        return;
      }
      if (url.origin !== window.location.origin) return;
      var path = url.pathname.replace(/\/+$/, "") || "/";
      if (path === currentPath) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function restoreDialogFocus(dialog) {
    var opener = dialogOpeners.get(dialog);
    dialogOpeners.delete(dialog);
    focusElement(opener);
  }

  function finishDialogClose(dialog) {
    if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
    restoreDialogFocus(dialog);
  }

  function openNativeDialog(dialog, opener) {
    if (!dialog) return false;
    if (opener) dialogOpeners.set(dialog, opener);
    if (!dialog.open) {
      try {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      } catch (_) {
        dialog.setAttribute("open", "");
      }
    }
    document.body.classList.add("dialog-open");
    return true;
  }

  function closeNativeDialog(dialog) {
    if (!dialog || !dialog.open) return;
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      finishDialogClose(dialog);
    }
  }

  function initDialogs() {
    all("dialog").forEach(function (dialog) {
      dialog.addEventListener("close", function () {
        finishDialogClose(dialog);
      });
      dialog.addEventListener("click", function (event) {
        if (event.target !== dialog || dialog.hasAttribute("data-lightbox")) return;
        var rect = dialog.getBoundingClientRect();
        var outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
        if (outside) closeNativeDialog(dialog);
      });
      dialog.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && typeof dialog.showModal !== "function") {
          event.preventDefault();
          closeNativeDialog(dialog);
        }
      });
    });

    all("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () {
        closeNativeDialog(button.closest("dialog"));
      });
    });

    all("[data-donation-open]").forEach(function (button) {
      button.addEventListener("click", function () {
        var scope = button.closest("article") || document;
        openNativeDialog(scope.querySelector("[data-donation-dialog]"), button);
      });
    });
  }

  function initSearch() {
    var triggers = all("[data-search-open]");
    if (!triggers.length) return;

    function fallback(trigger) {
      var dialog = document.querySelector("[data-search-dialog]");
      if (!dialog) return;
      dialog.setAttribute("data-search-state-active", "unavailable");
      var unavailable = dialog.querySelector('[data-search-state="unavailable"]');
      if (unavailable) unavailable.hidden = false;
      openNativeDialog(dialog, trigger);
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var widget = window.SearchWidget;
        if (!widget || typeof widget.open !== "function") {
          fallback(trigger);
          return;
        }
        try {
          var result = widget.open();
          if (result && typeof result.catch === "function") {
            result.catch(function () {
              fallback(trigger);
            });
          }
        } catch (_) {
          fallback(trigger);
        }
      });
    });
  }

  function initArticleEnhancements() {
    all("[data-article-content]").forEach(function (content) {
      all("img", content).forEach(function (image) {
        image.setAttribute("loading", "lazy");
        image.setAttribute("decoding", "async");
        if (!image.hasAttribute("alt")) image.setAttribute("alt", "");
      });

      all("table", content).forEach(function (table) {
        table.setAttribute("tabindex", "0");
        table.setAttribute("data-table-scroll", "");
      });

      all("a[target]", content).forEach(function (link) {
        if (String(link.getAttribute("target")).toLowerCase() !== "_blank") return;
        var url;
        try {
          url = new URL(link.getAttribute("href") || "", window.location.href);
        } catch (_) {
          return;
        }
        if (url.origin === window.location.origin) return;
        if (link.relList) {
          link.relList.add("noopener");
          link.relList.add("noreferrer");
        } else {
          var rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
          if (rel.indexOf("noopener") === -1) rel.push("noopener");
          if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
          link.setAttribute("rel", rel.join(" "));
        }
      });
    });
  }

  function uniqueHeadingId(heading, index) {
    if (heading.id) return heading.id;
    var source = heading.textContent.trim().toLowerCase();
    var base;
    try {
      base = source.normalize("NFKD").replace(/[^\p{Letter}\p{Number}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 72);
    } catch (_) {
      base = source.replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 72);
    }
    if (!base) base = "section-" + String(index + 1);
    var candidate = base;
    var suffix = 2;
    while (document.getElementById(candidate)) {
      candidate = base + "-" + suffix;
      suffix += 1;
    }
    heading.id = candidate;
    return candidate;
  }

  function initToc() {
    all("[data-toc]").forEach(function (container) {
      var scope = container.closest(".article-layout") || container.closest("article") || document;
      var content = scope.querySelector("[data-article-content]") || document.querySelector("[data-article-content]");
      if (!content) return;
      var headings = all("h2, h3, h4", content).filter(function (heading) {
        return !heading.hidden && heading.textContent.trim();
      });
      if (!headings.length) return;

      var list = document.createElement("ol");
      list.className = "toc-list";
      headings.forEach(function (heading, index) {
        var id = uniqueHeadingId(heading, index);
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.className = "toc-link";
        link.href = "#" + id;
        link.setAttribute("data-toc-link", "");
        link.setAttribute("data-level", heading.tagName.slice(1));
        link.textContent = heading.textContent.trim();
        item.appendChild(link);
        list.appendChild(item);
      });
      container.replaceChildren(list);
    });

    var links = all("[data-toc-link]");
    if (!links.length) return;
    var entries = links.map(function (link) {
      var id = decodeURIComponent(link.hash.slice(1));
      return { link: link, heading: document.getElementById(id) };
    }).filter(function (entry) {
      return entry.heading;
    });
    var scheduled = false;
    var activeLink = null;

    function update() {
      scheduled = false;
      var active = entries[0];
      var threshold = Math.min(160, window.innerHeight * 0.28);
      entries.forEach(function (entry) {
        if (entry.heading.getBoundingClientRect().top <= threshold) active = entry;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        active = entries[entries.length - 1];
      }
      if (!active || active.link === activeLink) return;
      activeLink = active.link;
      entries.forEach(function (entry) {
        var selected = entry === active;
        entry.link.classList.toggle("is-active", selected);
        if (selected) entry.link.setAttribute("aria-current", "location");
        else entry.link.removeAttribute("aria-current");
      });
    }

    function requestUpdate() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    if (typeof window.ResizeObserver === "function") {
      var observer = new ResizeObserver(requestUpdate);
      entries.forEach(function (entry) { observer.observe(entry.heading); });
    }
    update();
  }

  function pageUrl(hash) {
    var url = new URL(window.location.href);
    if (hash) url.hash = hash;
    return url.href;
  }

  function canonicalUrl(trigger) {
    if (trigger && trigger.dataset.url) return new URL(trigger.dataset.url, window.location.href).href;
    var canonical = document.querySelector('link[rel="canonical"]');
    return canonical && canonical.href ? canonical.href : pageUrl();
  }

  async function copyText(text) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Continue to the selection-based fallback.
      }
    }

    var previousFocus = document.activeElement;
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("aria-hidden", "true");
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    var copied = false;
    try {
      copied = typeof document.execCommand === "function" && document.execCommand("copy");
    } catch (_) {
      copied = false;
    }
    textarea.remove();
    focusElement(previousFocus);
    return copied;
  }

  function initHeadingAnchors() {
    if (options.headingAnchors === false) return;
    all("[data-article-content]").forEach(function (content) {
      all("h2, h3, h4, h5, h6", content).forEach(function (heading, index) {
        var id = uniqueHeadingId(heading, index);
        if (heading.querySelector(":scope > .heading-anchor")) return;
        var anchor = document.createElement("a");
        anchor.className = "heading-anchor";
        anchor.href = "#" + id;
        anchor.textContent = "#";
        anchor.setAttribute("aria-label", message("anchor"));
        anchor.setAttribute("title", message("anchor"));
        anchor.addEventListener("click", function () {
          copyText(pageUrl(id)).then(function (copied) {
            toast(message(copied ? "linkCopied" : "copyFailed"));
          });
        });
        heading.appendChild(anchor);
      });
    });
  }

  function codeFromButton(button) {
    var targetId = button.getAttribute("data-code-target");
    var target = targetId ? document.getElementById(targetId) : button.closest("pre");
    if (!target) return "";
    var code = target.matches("code") ? target : target.querySelector("code");
    if (code) return code.textContent;
    var clone = target.cloneNode(true);
    all("[data-copy-code]", clone).forEach(function (control) { control.remove(); });
    return clone.textContent || "";
  }

  function initCodeCopy() {
    if (options.codeCopy === false) return;
    all("[data-article-content]").forEach(function (content) {
      all("pre", content).forEach(function (pre) {
        if (pre.querySelector("[data-copy-code]")) return;
        var label = pre.getAttribute("data-copy-label") || content.getAttribute("data-copy-code-label") || message("copyCode");
        if (!label) return;
        var button = document.createElement("button");
        button.type = "button";
        button.className = "code-copy-button";
        button.setAttribute("data-copy-code", "");
        button.setAttribute("aria-label", label);
        button.textContent = label;
        pre.appendChild(button);
      });
    });

    document.addEventListener("click", async function (event) {
      var button = event.target.closest("[data-copy-code]");
      if (!button) return;
      var code = codeFromButton(button);
      if (!code.trim()) {
        toast(message("noCode"));
        return;
      }
      var original = button.getAttribute("data-original-label") || button.textContent || message("copyCode");
      button.setAttribute("data-original-label", original);
      button.disabled = true;
      var copied = await copyText(code);
      button.disabled = false;
      var status = message(copied ? "copied" : "copyFailed");
      if (copied) button.textContent = message("copied") || original;
      toast(status);
      if (copied) {
        window.setTimeout(function () {
          if (button.isConnected) button.textContent = original;
        }, 1800);
      }
    });
  }

  function initLightbox() {
    if (options.lightbox === false) return;
    var dialog = document.querySelector("[data-lightbox]");
    var content = document.querySelector("[data-article-content]");
    if (!dialog || !content) return;
    var preview = dialog.querySelector("[data-lightbox-image]");
    var caption = dialog.querySelector("[data-lightbox-caption]");
    var count = dialog.querySelector("[data-lightbox-count]");
    var previous = dialog.querySelector("[data-lightbox-previous]");
    var next = dialog.querySelector("[data-lightbox-next]");
    if (!preview) return;

    var images = all("img", content).filter(function (image) {
      if (image.closest("[data-no-lightbox]") || image.hasAttribute("data-no-lightbox")) return false;
      var link = image.closest("a");
      return !link || link.hasAttribute("data-lightbox");
    });
    if (!images.length) return;
    var current = 0;

    function sourceUrl(image) {
      return image.currentSrc || image.src || image.getAttribute("src") || "";
    }

    function show(index) {
      current = (index + images.length) % images.length;
      var source = images[current];
      preview.removeAttribute("srcset");
      preview.src = sourceUrl(source);
      preview.alt = source.alt || "";
      var sourceCaption = source.getAttribute("data-caption") || "";
      var figure = source.closest("figure");
      var figureCaption = figure ? figure.querySelector("figcaption") : null;
      if (!sourceCaption && figureCaption) sourceCaption = figureCaption.textContent.trim();
      if (!sourceCaption) sourceCaption = source.alt || "";
      if (caption) {
        caption.textContent = sourceCaption;
        caption.hidden = !sourceCaption;
      }
      if (count) count.textContent = message("imageOf", current + 1, images.length);
      if (previous) previous.hidden = images.length < 2;
      if (next) next.hidden = images.length < 2;
      [current - 1, current + 1].forEach(function (nearby) {
        if (images.length < 2) return;
        var wrapped = (nearby + images.length) % images.length;
        var preload = new Image();
        preload.src = sourceUrl(images[wrapped]);
      });
    }

    images.forEach(function (image, index) {
      var link = image.closest('a[data-lightbox]');
      var trigger = link || image;
      var figure = image.closest("figure");
      var nearbyCaption = figure ? figure.querySelector("figcaption") : null;
      var description = image.alt || (nearbyCaption ? nearbyCaption.textContent.trim() : "") || dialog.getAttribute("aria-label") || "";
      var label = message("openImage", description);
      if (!link) {
        image.classList.add("lightbox-trigger");
        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");
        image.setAttribute("aria-haspopup", "dialog");
      }
      if (label) trigger.setAttribute("aria-label", label);
      trigger.addEventListener("click", function (event) {
        event.preventDefault();
        show(index);
        openNativeDialog(dialog, trigger);
      });
      if (!link) {
        image.addEventListener("keydown", function (event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          show(index);
          openNativeDialog(dialog, image);
        });
      }
    });

    if (previous) previous.addEventListener("click", function () { show(current - 1); });
    if (next) next.addEventListener("click", function () { show(current + 1); });
    var close = dialog.querySelector("[data-close-lightbox]");
    if (close) close.addEventListener("click", function () { closeNativeDialog(dialog); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeNativeDialog(dialog);
    });
    dialog.addEventListener("keydown", function (event) {
      if (images.length < 2) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(current + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        show(0);
      } else if (event.key === "End") {
        event.preventDefault();
        show(images.length - 1);
      }
    });
  }

  function initSharingAndPrint() {
    all("[data-copy-link]").forEach(function (button) {
      button.addEventListener("click", async function () {
        button.disabled = true;
        var copied = await copyText(canonicalUrl(button));
        button.disabled = false;
        toast(message(copied ? "linkCopied" : "copyFailed"));
      });
    });

    all("[data-share]").forEach(function (button) {
      button.addEventListener("click", async function () {
        button.disabled = true;
        var url = canonicalUrl(button);
        if (typeof navigator.share === "function") {
          try {
            await navigator.share({ title: button.getAttribute("data-title") || document.title, url: url });
            button.disabled = false;
            return;
          } catch (error) {
            if (error && error.name === "AbortError") {
              button.disabled = false;
              return;
            }
          }
        }
        var copied = await copyText(url);
        button.disabled = false;
        toast(message(copied ? "linkCopied" : "shareUnavailable"));
      });
    });

    all("[data-print]").forEach(function (button) {
      button.addEventListener("click", function () {
        window.print();
      });
    });

    all("[data-retry]").forEach(function (button) {
      button.addEventListener("click", function () {
        window.location.reload();
      });
    });
  }

  function initReadingPreferences() {
    var controls = all("[data-font-decrease], [data-font-increase], button[data-reading-width], [data-focus-toggle], [data-preferences-reset]");
    var defaultSize = clamp(Math.round(numberValue(parseFloat(getComputedStyle(root).getPropertyValue("--cx-font-size")), 17)), 14, 24);
    var minimum = 14;
    var maximum = 24;
    var preferencesAllowed = root.dataset.preferencesAllowed !== "false";
    var saved = preferencesAllowed ? parseJSON(storage.get("cxsl-reading"), {}) : {};
    var state = normalise(saved);

    function normalise(value) {
      value = value && typeof value === "object" ? value : {};
      var size = numberValue(value.fontSize, defaultSize);
      return {
        fontSize: clamp(Math.round(size), minimum, maximum),
        width: value.width === "wide" ? "wide" : "standard",
        focus: root.dataset.focusAllowed !== "false" && (value.focus === true || value.focus === "true")
      };
    }

    function apply(value) {
      state = normalise(value);
      if (state.fontSize === defaultSize) root.style.removeProperty("--cx-reader-font-size");
      else root.style.setProperty("--cx-reader-font-size", state.fontSize + "px");
      root.dataset.readingWidth = state.width;
      if (state.focus) root.dataset.focus = "true";
      else delete root.dataset.focus;

      all("[data-font-size-output]").forEach(function (output) {
        output.value = String(state.fontSize);
        output.textContent = String(state.fontSize);
      });
      all("[data-font-decrease]").forEach(function (button) { button.disabled = state.fontSize <= minimum; });
      all("[data-font-increase]").forEach(function (button) { button.disabled = state.fontSize >= maximum; });
      all("button[data-reading-width]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-reading-width") === state.width));
      });
      all("[data-focus-toggle]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(state.focus));
        var label = message(state.focus ? "exitFocusMode" : "focusMode");
        if (label) button.textContent = label;
      });
    }

    function save(announce) {
      storage.set("cxsl-reading", JSON.stringify(state));
      if (announce) toast(message("preferencesSaved"));
    }

    apply(state);
    if (!controls.length || !preferencesAllowed) return;

    all("[data-font-decrease]").forEach(function (button) {
      button.addEventListener("click", function () {
        apply({ fontSize: state.fontSize - 1, width: state.width, focus: state.focus });
        save(true);
      });
    });
    all("[data-font-increase]").forEach(function (button) {
      button.addEventListener("click", function () {
        apply({ fontSize: state.fontSize + 1, width: state.width, focus: state.focus });
        save(true);
      });
    });
    all("button[data-reading-width]").forEach(function (button) {
      button.addEventListener("click", function () {
        apply({ fontSize: state.fontSize, width: button.getAttribute("data-reading-width"), focus: state.focus });
        save(true);
      });
    });
    all("[data-focus-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        if (root.dataset.focusAllowed === "false") return;
        apply({ fontSize: state.fontSize, width: state.width, focus: !state.focus });
        save(true);
      });
    });
    all("[data-preferences-reset]").forEach(function (button) {
      button.addEventListener("click", function () {
        storage.remove("cxsl-reading");
        apply({ fontSize: defaultSize, width: "standard", focus: false });
        toast(message("preferencesReset"));
      });
    });

    window.addEventListener("storage", function (event) {
      if (event.key !== "cxsl-reading") return;
      apply(parseJSON(event.newValue, { fontSize: defaultSize, width: "standard", focus: false }));
    });
  }

  function initPageScroll() {
    var progressBars = all("[data-reading-progress]");
    var backToTop = document.querySelector("[data-back-to-top]");
    if (!progressBars.length && !backToTop) return;
    var scheduled = false;

    function update() {
      scheduled = false;
      var progress = 0;
      var content = document.querySelector("[data-article-content]");
      if (content) {
        var top = content.getBoundingClientRect().top + window.scrollY;
        var start = Math.max(0, top - 100);
        var end = top + content.offsetHeight - window.innerHeight;
        progress = end > start ? (window.scrollY - start) / (end - start) : 1;
      } else {
        var range = document.documentElement.scrollHeight - window.innerHeight;
        progress = range > 0 ? window.scrollY / range : 0;
      }
      progress = clamp(progress, 0, 1);
      var percentage = Math.round(progress * 100);
      progressBars.forEach(function (bar) {
        bar.style.width = percentage + "%";
        bar.setAttribute("data-progress", String(percentage));
        var label = message("scrollProgress", percentage);
        if (label) bar.setAttribute("data-progress-label", label);
      });
      if (backToTop) backToTop.hidden = window.scrollY < Math.max(480, window.innerHeight * 0.65);
    }

    function requestUpdate() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    if (backToTop) {
      backToTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
      });
    }
    update();
  }

  function parseTags(value) {
    var raw = String(value || "").trim();
    if (!raw) return [];
    if (raw.charAt(0) === "[") {
      var parsed = parseJSON(raw, []);
      if (Array.isArray(parsed)) return parsed.map(function (tag) { return String(tag).trim(); }).filter(Boolean);
    }
    return raw.split(",").map(function (tag) { return tag.trim(); }).filter(Boolean);
  }

  function normaliseFilter(value) {
    return String(value || "all").trim().toLocaleLowerCase();
  }

  function updateCountStatus(status, count) {
    if (!status) return;
    var template = status.getAttribute("data-filter-template") || status.getAttribute("data-label") || message("filterStatus") || status.textContent.trim();
    if (!template) return;
    var output;
    if (template.indexOf("{0}") !== -1) output = format(template, [count]);
    else if (/\d+/.test(template)) output = template.replace(/\d+/, String(count));
    else output = template;
    status.textContent = output;
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
  }

  function initPortfolio() {
    all("[data-portfolio]").forEach(function (section) {
      var items = all("[data-project], [data-portfolio-item]", section);
      var filterGroup = section.querySelector("[data-portfolio-filters]");
      if (!filterGroup || !items.length) return;
      var known = Object.create(null);

      items.forEach(function (item) {
        parseTags(item.getAttribute("data-tags")).forEach(function (tag) {
          known[normaliseFilter(tag)] = known[normaliseFilter(tag)] || tag;
        });
      });

      Object.keys(known).forEach(function (key) {
        var exists = all("[data-portfolio-filter]", filterGroup).some(function (button) {
          return normaliseFilter(button.getAttribute("data-portfolio-filter")) === key;
        });
        if (exists) return;
        var button = document.createElement("button");
        button.type = "button";
        button.className = "filter-button";
        button.setAttribute("data-portfolio-filter", known[key]);
        button.setAttribute("aria-pressed", "false");
        button.textContent = known[key];
        filterGroup.appendChild(button);
      });

      var buttons = all("[data-portfolio-filter]", filterGroup);
      var status = section.querySelector("[data-portfolio-filter-status], [data-portfolio-status]");

      function apply(value) {
        var active = normaliseFilter(value);
        var showAll = active === "all" || active === "*";
        var count = 0;
        items.forEach(function (item) {
          var tags = parseTags(item.getAttribute("data-tags")).map(normaliseFilter);
          var visible = showAll || tags.indexOf(active) !== -1;
          item.hidden = !visible;
          item.classList.toggle("is-filtered-out", !visible);
          if (visible) count += 1;
        });
        buttons.forEach(function (button) {
          var selected = normaliseFilter(button.getAttribute("data-portfolio-filter")) === active || (showAll && normaliseFilter(button.getAttribute("data-portfolio-filter")) === "all");
          button.setAttribute("aria-pressed", String(selected));
          button.classList.toggle("is-active", selected);
        });
        section.setAttribute("data-active-filter", value);
        updateCountStatus(status, count);
      }

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          apply(button.getAttribute("data-portfolio-filter") || "all");
        });
      });

      filterGroup.addEventListener("keydown", function (event) {
        if (["ArrowLeft", "ArrowRight", "Home", "End"].indexOf(event.key) === -1) return;
        var current = buttons.indexOf(document.activeElement);
        if (current === -1) return;
        event.preventDefault();
        var next = current;
        if (event.key === "ArrowLeft") next = (current - 1 + buttons.length) % buttons.length;
        if (event.key === "ArrowRight") next = (current + 1) % buttons.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = buttons.length - 1;
        focusElement(buttons[next]);
      });

      apply("all");
    });
  }

  function initRelatedPosts() {
    all("[data-related-grid]").forEach(function (grid) {
      var configuredLimit = Number(grid.getAttribute("data-related-limit"));
      var rawLimit = grid.getAttribute("data-related-limit");
      var limit = rawLimit !== null && rawLimit.trim() !== "" && Number.isFinite(configuredLimit) && configuredLimit >= 0 ? Math.floor(configuredLimit) : Infinity;
      var entries = Array.prototype.slice.call(grid.children).filter(function (item) {
        return item.matches(".related-item, [data-relevance]") || item.querySelector(".post-card[data-post-id]");
      }).map(function (item, index) {
        var card = item.matches("[data-post-id]") ? item : item.querySelector("[data-post-id]");
        return {
          item: item,
          index: index,
          id: card ? String(card.getAttribute("data-post-id") || "") : "",
          relevance: numberValue(item.getAttribute("data-relevance"), 0),
          published: numberValue(item.getAttribute("data-published"), 0)
        };
      });

      entries.sort(function (left, right) {
        return right.relevance - left.relevance || right.published - left.published || left.index - right.index;
      });
      var seen = new Set();
      var kept = 0;
      entries.forEach(function (entry) {
        if (entry.id && seen.has(entry.id)) {
          entry.item.remove();
          return;
        }
        if (entry.id) seen.add(entry.id);
        if (kept >= limit) {
          entry.item.remove();
          return;
        }
        grid.appendChild(entry.item);
        kept += 1;
      });
    });
  }

  function initHomePostLimits() {
    ["featured", "random"].forEach(function (kind) {
      var grid = document.querySelector("[data-" + kind + "-limit]");
      if (!grid) return;
      var limit = Number(grid.getAttribute("data-" + kind + "-limit"));
      if (!Number.isFinite(limit) || limit < 0) return;
      var cards = Array.prototype.slice.call(grid.querySelectorAll(".post-card"));
      cards.slice(limit).forEach(function (card) { card.remove(); });
    });
  }

  function initRecentDocuments() {
    all("[data-docs-recent]").forEach(function (list) {
      var hasLimit = list.hasAttribute("data-recent-limit");
      var rawLimit = list.getAttribute("data-recent-limit");
      var configuredLimit = Number(rawLimit);
      var isHomeList = Boolean(list.closest("[data-home-module='docs']")) || list.classList.contains("recent-docs");
      var limit = hasLimit || isHomeList ? 6 : Infinity;
      if ((hasLimit || isHomeList) && rawLimit !== null && rawLimit.trim() !== "" && Number.isFinite(configuredLimit) && configuredLimit >= 0) {
        limit = Math.floor(configuredLimit);
      }
      var entries = Array.prototype.slice.call(list.children).filter(function (item) {
        return item.matches("li, article");
      }).map(function (item, index) {
        var modified = numberValue(item.getAttribute("data-doc-modified"), 0);
        return { item: item, index: index, modified: Math.max(0, modified) };
      });
      entries.sort(function (left, right) {
        if (left.modified === 0 && right.modified !== 0) return 1;
        if (right.modified === 0 && left.modified !== 0) return -1;
        return right.modified - left.modified || left.index - right.index;
      });
      entries.forEach(function (entry, index) {
        list.appendChild(entry.item);
        if (index >= limit) entry.item.remove();
      });
    });
  }

  function sortedWeightedItems(list, weightAttribute, titleAttribute, publishedAttribute) {
    return Array.prototype.slice.call(list.children).filter(function (item) {
      return item.tagName === "LI";
    }).map(function (item, index) {
      return {
        item: item,
        index: index,
        weight: numberValue(item.getAttribute(weightAttribute), 0),
        title: item.getAttribute(titleAttribute) || item.textContent.trim(),
        published: publishedAttribute ? numberValue(item.getAttribute(publishedAttribute), 0) : 0
      };
    }).sort(function (left, right) {
      return right.weight - left.weight || left.title.localeCompare(right.title, root.lang || undefined) || right.published - left.published || left.index - right.index;
    });
  }

  function docControlledLists(button) {
    var item = button.closest("li");
    if (!item) return [];
    return all(":scope > .docs-post-list, :scope > .docs-tree", item);
  }

  function setDocExpanded(button, expanded) {
    button.setAttribute("aria-expanded", String(expanded));
    docControlledLists(button).forEach(function (list) { list.hidden = !expanded; });
    var collapseLabel = button.getAttribute("data-collapse-label");
    var expandLabel = button.getAttribute("data-expand-label");
    if (expanded && collapseLabel) button.setAttribute("aria-label", collapseLabel);
    if (!expanded && expandLabel) button.setAttribute("aria-label", expandLabel);
  }

  function setNavigationLink(link, entry) {
    if (!link) return;
    if (!entry || !entry.url) {
      link.hidden = true;
      link.removeAttribute("href");
      return;
    }
    link.setAttribute("href", entry.url);
    var title = link.querySelector("span");
    if (title) title.textContent = entry.title || "";
    link.hidden = false;
  }

  function initDocumentation() {
    all(".docs-tree, .docs-post-list").forEach(function (list) {
      var entries = sortedWeightedItems(list, "data-doc-weight", "data-doc-title", null);
      entries.forEach(function (entry) { list.appendChild(entry.item); });
    });

    var docToggles = all("[data-doc-toggle]");
    docToggles.forEach(function (button) {
      if (options.collapsibleDocs === false) {
        button.hidden = true;
        setDocExpanded(button, true);
        return;
      }
      setDocExpanded(button, button.getAttribute("aria-expanded") !== "false");
      button.addEventListener("click", function () {
        setDocExpanded(button, button.getAttribute("aria-expanded") !== "true");
      });
    });

    all(".docs-tree a[aria-current='page']").forEach(function (link) {
      var category = link.closest("li.docs-category");
      while (category) {
        var toggle = category.querySelector(":scope > .docs-category-row [data-doc-toggle]");
        if (toggle) setDocExpanded(toggle, true);
        var parentList = category.parentElement;
        var parentNode = parentList ? parentList.parentElement : null;
        category = parentNode ? parentNode.closest("li.docs-category") : null;
      }
    });

    all("[data-docs-order]").forEach(function (source) {
      var current = source.getAttribute("data-current-post");
      var entries = sortedWeightedItems(source, "data-doc-weight", "data-doc-title", "data-doc-published").map(function (entry) {
        return {
          id: entry.item.getAttribute("data-post-id") || "",
          title: entry.item.getAttribute("data-title") || entry.title,
          url: entry.item.getAttribute("data-permalink") || ""
        };
      });
      var index = entries.findIndex(function (entry) { return entry.id === current; });
      var navigation = source.parentElement;
      setNavigationLink(navigation.querySelector("[data-doc-previous]"), index > 0 ? entries[index - 1] : null);
      setNavigationLink(navigation.querySelector("[data-doc-next]"), index !== -1 && index < entries.length - 1 ? entries[index + 1] : null);
    });
  }

  function initSeries() {
    all("[data-series-list]").forEach(function (list) {
      var entries = sortedWeightedItems(list, "data-series-weight", "data-series-title", "data-series-published");
      entries.forEach(function (entry) { list.appendChild(entry.item); });
      var current = list.getAttribute("data-current-post");
      var index = entries.findIndex(function (entry) { return entry.item.getAttribute("data-post-id") === current; });

      entries.forEach(function (entry, entryIndex) {
        var link = entry.item.querySelector("a");
        if (!link) return;
        var selected = entryIndex === index;
        link.classList.toggle("is-active", selected);
        if (selected) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });

      if (index !== -1) {
        var panel = list.closest(".series-panel") || list.parentElement;
        var progress = panel.querySelector("[data-series-progress]");
        if (progress) {
          var template = progress.getAttribute("data-label") || message("seriesProgress");
          progress.textContent = template ? format(template, [entries.length, index + 1]) : String(index + 1) + " / " + String(entries.length);
        }
        setNavigationLink(panel.querySelector("[data-series-previous]"), index > 0 ? {
          url: entries[index - 1].item.getAttribute("data-permalink"),
          title: entries[index - 1].item.getAttribute("data-title") || entries[index - 1].title
        } : null);
        setNavigationLink(panel.querySelector("[data-series-next]"), index < entries.length - 1 ? {
          url: entries[index + 1].item.getAttribute("data-permalink"),
          title: entries[index + 1].item.getAttribute("data-title") || entries[index + 1].title
        } : null);
      }
    });
  }

  function initLoginRedirect() {
    var link = document.querySelector("[data-login-link]");
    if (!link) return;
    if (/^\/(login|logout|signup|password-reset)/.test(window.location.pathname)) return;
    var current = window.location.pathname + window.location.search + window.location.hash;
    link.setAttribute("href", "/login?redirect_uri=" + encodeURIComponent(current));
  }

  function initialise() {
    [
      initLoginRedirect,
      initAnnouncement,
      initTheme,
      initDetailsMenus,
      initMobileMenu,
      initSubmenusAndCurrentLinks,
      initDialogs,
      initSearch,
      initArticleEnhancements,
      initToc,
      initHeadingAnchors,
      initCodeCopy,
      initLightbox,
      initSharingAndPrint,
      initReadingPreferences,
      initPageScroll,
      initPortfolio,
      initHomePostLimits,
      initRelatedPosts,
      initRecentDocuments,
      initDocumentation,
      initSeries
    ].forEach(function (initialiser) {
      try {
        initialiser();
      } catch (_) {
        if (window.console && typeof window.console.error === "function") {
          window.console.error("[CXSL] " + initialiser.name + " initialisation failed");
        }
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialise, { once: true });
  else initialise();
})();
