(() => {
  document.addEventListener("mousedown", handleMouseDown);
  document.addEventListener("click", handleClick);
  document.addEventListener("input", handleInput);
  document.addEventListener("focusin", handleFocusIn);

  syncAllControls(document);

  window.formControls = {
    resetFieldDefaults,
  };

  function handleMouseDown(event) {
    const formatButton = event.target.closest("[data-form-format]");
    if (formatButton) {
      event.preventDefault();
    }
  }

  function handleClick(event) {
    const formatButton = event.target.closest("[data-form-format]");
    if (formatButton) {
      event.preventDefault();
      applyTextareaFormatFromButton(formatButton);
      return;
    }

    const ratingButton = event.target.closest("[data-form-rating-star]");
    if (ratingButton) {
      event.preventDefault();
      applyRatingFromButton(ratingButton, event);
      return;
    }

    const tagButton = event.target.closest("[data-form-tag-value]");
    if (tagButton) {
      event.preventDefault();
      applyTagSuggestionFromButton(tagButton);
    }
  }

  function handleInput(event) {
    const durationPart = event.target.closest(
      "[data-form-duration-hours], [data-form-duration-minutes]",
    );
    if (durationPart) {
      syncDurationField(durationPart.closest("[data-form-duration]"));
      return;
    }

    const tagsInput = event.target.closest("[data-form-tags-input]");
    if (tagsInput) {
      renderTagSuggestions(tagsInput);
    }
  }

  function handleFocusIn(event) {
    const tagsInput = event.target.closest("[data-form-tags-input]");
    if (tagsInput) {
      renderTagSuggestions(tagsInput);
    }
  }

  function syncAllControls(root) {
    if (!root || typeof root.querySelectorAll !== "function") {
      return;
    }

    for (const field of root.querySelectorAll("[data-form-rating-input]")) {
      syncRatingField(field.closest(".form-field"));
    }

    for (const field of root.querySelectorAll("[data-form-duration]")) {
      syncDurationField(field);
    }

    for (const container of root.querySelectorAll(
      "[data-form-tag-suggestions]",
    )) {
      hideTagSuggestions(container);
    }
  }

  function resetFieldDefaults(form, fields, context = {}) {
    if (!form || !Array.isArray(fields)) {
      return;
    }

    for (const field of fields) {
      const fieldName = String(field?.name || "").trim();
      if (!fieldName) {
        continue;
      }

      const fieldType = String(field?.type || "text").trim();

      if (fieldType === "duration") {
        setControlValue(form.elements[`${fieldName}Hours`], "");
        setControlValue(form.elements[`${fieldName}Minutes`], "");
        setControlValue(form.elements[fieldName], "");
        syncDurationField(
          form.elements[fieldName]?.closest?.(".form-field") || null,
        );
        continue;
      }

      const fieldElement = form.elements[fieldName];
      if (!fieldElement) {
        continue;
      }

      if (fieldType === "checkbox") {
        fieldElement.checked = false;
        continue;
      }

      if (fieldType === "rating") {
        fieldElement.value = "";
        syncRatingField(fieldElement.closest(".form-field"));
        continue;
      }

      if (fieldType === "tags") {
        fieldElement.value = "";
        hideTagSuggestions(
          fieldElement
            .closest(".form-field")
            ?.querySelector("[data-form-tag-suggestions]"),
        );
        continue;
      }

      if (field.defaultValue) {
        fieldElement.value = resolveDefaultValue(field.defaultValue, context);
        continue;
      }

      fieldElement.value = "";
    }
  }

  function applyTextareaFormatFromButton(button) {
    const textarea = button.closest(".form-field")?.querySelector("textarea");
    if (!textarea) {
      return;
    }

    applyTextareaFormat(
      textarea,
      String(button.dataset.formFormat || "").trim(),
    );
  }

  function applyTextareaFormat(textarea, format) {
    const value = String(textarea.value || "");
    const start =
      typeof textarea.selectionStart === "number"
        ? textarea.selectionStart
        : value.length;
    const end =
      typeof textarea.selectionEnd === "number"
        ? textarea.selectionEnd
        : value.length;
    const selected = value.slice(start, end);

    if (format === "link") {
      const nextValue =
        value.slice(0, start) + `<a href="">${selected}</a>` + value.slice(end);
      textarea.value = nextValue;
      const cursor = start + '<a href="'.length;
      textarea.focus();
      textarea.setSelectionRange(cursor, cursor);
      return;
    }

    const tags = {
      bold: ["<strong>", "</strong>"],
      italic: ["<em>", "</em>"],
      quote: ["<blockquote>", "</blockquote>"],
      spoiler: ["<s>", "</s>"],
    }[format];

    if (!tags) {
      return;
    }

    const [prefix, suffix] = tags;
    const nextValue =
      value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    textarea.value = nextValue;
    const selectionStart = start + prefix.length;
    const selectionEnd = selectionStart + selected.length;
    textarea.focus();
    textarea.setSelectionRange(selectionStart, selectionEnd);
  }

  function applyRatingFromButton(button, event) {
    const field = button.closest(".form-field");
    if (!field) {
      return;
    }

    const starValue = Number(button.dataset.formRatingValue || "0");
    const rect = button.getBoundingClientRect();
    const clickX =
      Number.isFinite(event.clientX) && event.clientX > 0
        ? event.clientX - rect.left
        : rect.width;
    const nextValue =
      clickX < rect.width / 2 ? Math.max(0.5, starValue - 0.5) : starValue;
    setRatingFieldValue(field, nextValue);
  }

  function syncRatingField(field) {
    if (!field) {
      return;
    }

    const input = field.querySelector("[data-form-rating-input]");
    setRatingFieldValue(field, input ? input.value : "");
  }

  function setRatingFieldValue(field, value) {
    const input = field.querySelector("[data-form-rating-input]");
    const valueNode = field.querySelector("[data-form-rating-value]");
    const buttons = [...field.querySelectorAll("[data-form-rating-star]")];
    const normalized = normalizeRatingValue(value);

    if (input) {
      input.value = normalized === "" ? "" : String(normalized);
    }

    if (valueNode) {
      valueNode.textContent =
        normalized === "" ? "0 de 5" : `${formatRatingValue(normalized)} de 5`;
    }

    buttons.forEach((button, index) => {
      const starValue = index + 1;
      const icon = button.querySelector(".icone");
      button.classList.remove("is-full", "is-half", "is-empty");

      const state =
        normalized === ""
          ? "empty"
          : normalized >= starValue
            ? "full"
            : normalized >= starValue - 0.5
              ? "half"
              : "empty";

      button.classList.add(`is-${state}`);

      if (icon) {
        icon.className =
          state === "full"
            ? "icone iconeEstrela colored"
            : state === "half"
              ? "icone iconeEstrelaMeia colored"
              : "icone iconeEstrelaVazia muted";
      }
    });
  }

  function normalizeRatingValue(value) {
    const parsed = Number.parseFloat(String(value || "").replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return "";
    }

    const clamped = Math.min(5, Math.max(0, parsed));
    return Math.round(clamped * 2) / 2;
  }

  function formatRatingValue(value) {
    return String(value).replace(/\.0$/, "");
  }

  function syncDurationField(field) {
    if (!field) {
      return;
    }

    const hoursInput = field.querySelector("[data-form-duration-hours]");
    const minutesInput = field.querySelector("[data-form-duration-minutes]");
    const outputInput = field.querySelector("[data-form-duration-output]");

    if (!outputInput) {
      return;
    }

    outputInput.value = formatDurationValue(
      normalizeDurationPart(hoursInput ? hoursInput.value : ""),
      normalizeDurationPart(minutesInput ? minutesInput.value : ""),
    );
  }

  function formatDurationValue(hours, minutes) {
    const parts = [];
    if (hours !== "") {
      parts.push(`${hours}h`);
    }
    if (minutes !== "") {
      parts.push(`${minutes}m`);
    }
    return parts.join(" ");
  }

  function normalizeDurationPart(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed || !/^\d+$/.test(trimmed)) {
      return "";
    }

    return String(Number.parseInt(trimmed, 10));
  }

  function renderTagSuggestions(input) {
    const field = input.closest(".form-field");
    if (!field) {
      return;
    }

    const suggestionsNode = field.querySelector("[data-form-tag-suggestions]");
    if (!suggestionsNode) {
      return;
    }

    const tagSuggestionButtons = [
      ...suggestionsNode.querySelectorAll("[data-form-tag-value]"),
    ];
    const { currentFragment, selectedLookup } = getTagInputState(input.value);
    const fragment = currentFragment.toLowerCase();
    let shownCount = 0;
    let hasVisibleSuggestion = false;

    for (const button of tagSuggestionButtons) {
      const tag = String(button.dataset.formTagValue || "").trim();
      const normalized = tag.toLowerCase();
      let shouldShow = Boolean(tag);

      if (shouldShow && selectedLookup.has(normalized)) {
        shouldShow = false;
      }
      if (shouldShow && fragment && !normalized.startsWith(fragment)) {
        shouldShow = false;
      }
      if (shouldShow && shownCount >= 8) {
        shouldShow = false;
      }

      button.hidden = !shouldShow;

      if (shouldShow) {
        shownCount += 1;
        hasVisibleSuggestion = true;
      }
    }

    suggestionsNode.hidden = !hasVisibleSuggestion;
    if (!hasVisibleSuggestion) {
      hideTagSuggestions(suggestionsNode);
    }
  }

  function hideTagSuggestions(suggestionsNode) {
    if (!suggestionsNode) {
      return;
    }

    suggestionsNode.hidden = true;
    for (const button of suggestionsNode.querySelectorAll(
      "[data-form-tag-value]",
    )) {
      button.hidden = true;
    }
  }

  function applyTagSuggestionFromButton(button) {
    const field = button.closest(".form-field");
    if (!field) {
      return;
    }

    const input = field.querySelector("[data-form-tags-input]");
    if (!input) {
      return;
    }

    const cleanedTag = String(button.dataset.formTagValue || "").trim();
    if (!cleanedTag) {
      return;
    }

    const parts = String(input.value || "").split(",");
    parts.pop();
    const previousTags = parts.map((part) => part.trim()).filter(Boolean);
    const nextTags = [...previousTags, cleanedTag];

    input.value = `${nextTags.join(", ")}, `;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    renderTagSuggestions(input);
  }

  function getTagInputState(rawValue) {
    const parts = String(rawValue || "").split(",");
    const currentFragment = String(parts.pop() || "").trim();
    const selectedTags = parts.map((part) => part.trim()).filter(Boolean);
    const selectedLookup = new Set(
      selectedTags.map((tag) => tag.toLowerCase()),
    );

    return {
      currentFragment,
      selectedLookup,
    };
  }

  function setControlValue(control, value) {
    if (!control) {
      return;
    }

    control.value = value;
  }

  function resolveDefaultValue(value, context) {
    const normalized = String(value || "").trim();
    if (normalized === "currentYear") {
      return String(context.currentYear || "").trim();
    }
    if (normalized === "today") {
      return String(context.todayValue || "").trim();
    }
    return normalized;
  }
})();
