import { h } from "../shell/dom.js";
import { daysUntil } from "../lib/dates.js";

export const countdownLabel = (days) => (days >= 0 ? `D-${days}` : `D+${-days}`);

export function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default {
  meta: { id: "countdown", category: "focus", size: "small", source: "src_extension", command: () => "countdown" },
  defaults: { name: "New Year", date: `${new Date().getFullYear() + 1}-01-01` },
  render(el, ctx) {
    const { name, date } = ctx.settings;
    const big = h("div", { class: "tm y" });
    el.append(h("div", { class: "row" }, h("span", {}, name), h("span", { class: "dim" }, date)), big);
    const draw = () => {
      big.textContent = validDate(date) ? countdownLabel(daysUntil(date, new Date())) : "--";
    };
    draw();
    const id = setInterval(draw, 60000);
    return () => clearInterval(id);
  },
  settingsForm(settings, t) {
    const name = h("input", { class: "inp", type: "text", value: settings.name ?? "", maxlength: 60 });
    const date = h("input", { class: "inp", type: "date", value: settings.date ?? "" });
    const message = h("div", { class: "r", role: "alert" });
    date.addEventListener("input", () => { message.textContent = ""; });
    const form = h("form", { class: "form" },
      h("label", {}, t("countdownName"), name), h("label", {}, t("countdownDate"), date),
      message, h("div", { class: "acts" }, h("button", { type: "submit", class: "sbtn" }, t("save"))));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validDate(date.value)) {
        message.textContent = t("countdownInvalidDate");
        return;
      }
      form.dispatchEvent(new CustomEvent("save", { detail: { ...settings, name: name.value.trim() || date.value, date: date.value } }));
    });
    return form;
  },
};
