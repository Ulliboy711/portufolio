import { useState } from "react";
import { t } from "./main";
export default function Games() {
  const text = t(
    "Kod g‘oyani mahsulotga aylantiradi.|Code turns ideas into products.|Код превращает идеи в продукты.",
  );
  const [start, time] = useState(0),
    [value, type] = useState(""),
    [end, finish] = useState(0);
  return (
    <section>
      <small>Playground</small>
      <h2>{t("Tez yozish|Typing speed|Скорость печати")}</h2>
      <p>{text}</p>
      <textarea
        value={value}
        onPaste={(e) => e.preventDefault()}
        onChange={(e) => {
          if (!start) time(Date.now());
          type(e.target.value);
          finish(e.target.value === text ? Date.now() : 0);
        }}
      />
      <p>
        {[...value].filter((c, i) => text[i] === c).length} / {text.length}{" "}
        {end > start &&
          Math.round((12000 * value.length) / (end - start)) + " WPM"}
      </p>
      <button
        onClick={() => {
          type("");
          time(0);
          finish(0);
        }}
      >
        ↻ Reset
      </button>
    </section>
  );
}
