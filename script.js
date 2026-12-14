document.addEventListener("DOMContentLoaded", () => {
  document.addEventListener("input", updatePreview);
  updatePreview();
});

let skills = [];

const skillInput = document.getElementById("skill-input");
const skillTagsContainer = document.getElementById("skill-tags");

skillInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && skillInput.value.trim()) {
    event.preventDefault();
    addSkill(skillInput.value.trim());
    skillInput.value = "";
  }
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function addSkill(skill) {
  const normalized = skill.trim();
  if (normalized && !skills.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
    skills.push(normalized);
    renderSkills();
    updatePreview();
  }
}

function removeSkill(skill) {
  skills = skills.filter((item) => item !== skill);
  renderSkills();
  updatePreview();
}

function renderSkills() {
  skillTagsContainer.replaceChildren();

  skills.forEach((skill) => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.textContent = skill;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-skill";
    removeButton.setAttribute("aria-label", `Remove ${skill}`);
    removeButton.textContent = "×";
    removeButton.addEventListener("click", () => removeSkill(skill));

    tag.appendChild(removeButton);
    skillTagsContainer.appendChild(tag);
  });
}

function addEducation() {
  const container = document.getElementById("education-section");
  const entry = document.createElement("div");
  entry.className = "entry-card";
  entry.draggable = true;
  entry.innerHTML = `
    <input type="text" placeholder="Degree / Qualification" class="edu" aria-label="Degree or qualification">
    <input type="text" placeholder="Institution" class="edu" aria-label="Institution">
    <input type="text" placeholder="Year or duration" class="edu" aria-label="Year or duration">
    <button type="button" class="remove-entry" onclick="removeEntry(this)">Remove</button>
  `;
  container.appendChild(entry);
  addDragAndDropHandlers(entry);
}

function addExperience() {
  const container = document.getElementById("experience-section");
  const entry = document.createElement("div");
  entry.className = "entry-card";
  entry.innerHTML = `
    <input type="text" placeholder="Role / Job Title" class="exp" aria-label="Role or job title">
    <input type="text" placeholder="Company / Organization" class="exp" aria-label="Company or organization">
    <input type="text" placeholder="Duration" class="exp" aria-label="Duration">
    <button type="button" class="remove-entry" onclick="removeEntry(this)">Remove</button>
  `;
  container.appendChild(entry);
}

function removeEntry(button) {
  button.closest(".entry-card").remove();
  updatePreview();
}

function addDragAndDropHandlers(entry) {
  entry.addEventListener("dragstart", () => entry.classList.add("dragging"));
  entry.addEventListener("dragend", () => {
    entry.classList.remove("dragging");
    updatePreview();
  });

  entry.parentElement.addEventListener("dragover", (event) => {
    event.preventDefault();
    const dragging = document.querySelector(".entry-card.dragging");
    if (!dragging) return;

    const siblings = [...entry.parentElement.querySelectorAll(".entry-card:not(.dragging)")];
    const next = siblings.find((item) => {
      const bounds = item.getBoundingClientRect();
      return event.clientY < bounds.top + bounds.height / 2;
    });

    if (next) entry.parentElement.insertBefore(dragging, next);
    else entry.parentElement.appendChild(dragging);
  });
}

function readEntries(selector, groupSize) {
  const values = [...document.querySelectorAll(selector)].map((field) => field.value.trim());
  const entries = [];

  for (let index = 0; index < values.length; index += groupSize) {
    const group = values.slice(index, index + groupSize);
    if (group.some(Boolean)) entries.push(group);
  }

  return entries;
}

function updatePreview() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const summary = document.getElementById("summary").value.trim();
  const education = readEntries(".edu", 3);
  const experience = readEntries(".exp", 3);

  const educationHTML = education.length
    ? education.map(([degree, institution, year]) =>
        `<li><strong>${escapeHTML(degree || "Qualification")}</strong><span>${escapeHTML(institution)} ${institution && year ? "·" : ""} ${escapeHTML(year)}</span></li>`
      ).join("")
    : "<li class='empty-state'>Education details will appear here.</li>";

  const experienceHTML = experience.length
    ? experience.map(([role, company, duration]) =>
        `<li><strong>${escapeHTML(role || "Role")}</strong><span>${escapeHTML(company)} ${company && duration ? "·" : ""} ${escapeHTML(duration)}</span></li>`
      ).join("")
    : "<li class='empty-state'>Experience details will appear here.</li>";

  const preview = document.getElementById("resume-preview");
  preview.innerHTML = `
    <div class="resume-heading">
      <h2>${escapeHTML(name || "Your Name")}</h2>
      <p>${escapeHTML(email || "email@example.com")} ${email && phone ? " | " : ""} ${escapeHTML(phone)}</p>
    </div>
    <section class="resume-block">
      <h3>Profile</h3>
      <p>${escapeHTML(summary || "Add a concise professional summary to introduce yourself.")}</p>
    </section>
    <section class="resume-block">
      <h3>Education</h3>
      <ul>${educationHTML}</ul>
    </section>
    <section class="resume-block">
      <h3>Experience</h3>
      <ul>${experienceHTML}</ul>
    </section>
    <section class="resume-block">
      <h3>Skills</h3>
      <p>${skills.length ? skills.map(escapeHTML).join(" · ") : "Add relevant skills to display them here."}</p>
    </section>
  `;

  updateProgressBar();
}

function clearForm() {
  document.getElementById("resume-form").reset();
  document.getElementById("education-section").replaceChildren();
  document.getElementById("experience-section").replaceChildren();
  skills = [];
  renderSkills();
  updatePreview();
}

function updateProgressBar() {
  const fields = [...document.querySelectorAll("#resume-form input:not([type='button']), #resume-form textarea")];
  const filled = fields.filter((field) => field.value.trim()).length + (skills.length ? 1 : 0);
  const total = fields.length + 1;
  const percent = Math.round((filled / total) * 100);
  document.getElementById("progress-bar").style.width = `${percent}%`;
  document.getElementById("progress-bar").setAttribute("aria-valuenow", String(percent));
}

function downloadPDF() {
  const name = document.getElementById("name").value.trim();
  if (!name) {
    alert("Add your name before exporting your resume.");
    document.getElementById("name").focus();
    return;
  }
  window.print();
}
