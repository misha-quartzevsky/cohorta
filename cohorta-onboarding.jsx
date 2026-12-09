import { useState } from "react";
import { ArrowRight, ArrowLeft, ImagePlus, Plus, Pencil, Trash2, Check } from "lucide-react";

const ink = "#15172B";
const paper = "#F2F4F3";
const accent = "#D8E64F";
const muted = "#7D8091";
const line = "#E3E5EA";

const CITY_DATA = [
  { city: "Москва", universities: ["НИУ ВШЭ", "МГУ им. М.В. Ломоносова", "МГТУ им. Н.Э. Баумана", "РАНХиГС"] },
  { city: "Санкт-Петербург", universities: ["СПбГУ", "ИТМО", "НИУ ВШЭ (СПб)"] },
  { city: "Йошкар-Ола", universities: ["Институт iSpring", "ПГТУ"] },
  { city: "Казань", universities: ["КФУ", "КНИТУ-КАИ"] },
  { city: "Новосибирск", universities: ["НГУ", "НГТУ"] },
  { city: "Екатеринбург", universities: ["УрФУ"] },
];

const STEP_COPY = [
  { title: "Начнём с малого", subtitle: "Как к тебе обращаться внутри Cohorta" },
  { title: "Найдём твоих одногруппников", subtitle: "Город и вуз помогут собрать твоё учебное сообщество" },
  { title: "На какой ты ступени", subtitle: "Бакалавриат, специалитет или магистратура — программы отличаются" },
  { title: "Курс имеет значение", subtitle: "Так мы поймём, сколько всего у тебя ещё впереди" },
  { title: "Как устроена твоя учёба", subtitle: "Семестры, триместры, четверти — выбери то, что ближе" },
  { title: "Разложим год по полочкам", subtitle: "Создадим периоды сразу, чтобы не возвращаться к этому позже" },
  { title: "Последний штрих", subtitle: "Фото необязательно, но с ним твой профиль живее" },
];

const DEGREES = [
  { id: "bachelor", label: "Бакалавриат", courses: 6 },
  { id: "specialist", label: "Специалитет", courses: 6 },
  { id: "master", label: "Магистратура", courses: 2 },
  { id: "other", label: "Другое", courses: 0 },
];

const PERIOD_TYPES = [
  { id: "semester", label: "Семестры", word: "семестр" },
  { id: "trimester", label: "Триместры", word: "триместр" },
  { id: "quarter", label: "Четверти", word: "четверть" },
  { id: "custom", label: "Своё", word: "" },
];

function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
      <rect x="4" y="8" width="20" height="14" rx="3" transform="rotate(-6 4 8)" fill="none" stroke={accent} strokeWidth="1.6" />
      <rect x="9" y="12" width="20" height="14" rx="3" fill={accent} />
    </svg>
  );
}

export default function CohortaOnboarding() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  const [username, setUsername] = useState("");

  const [cityQuery, setCityQuery] = useState("");
  const [city, setCity] = useState("");
  const [university, setUniversity] = useState("");
  const [customUni, setCustomUni] = useState(false);
  const [uniCustomText, setUniCustomText] = useState("");

  const [degree, setDegree] = useState("");
  const [degreeCustom, setDegreeCustom] = useState("");

  const [course, setCourse] = useState(null);

  const [periodType, setPeriodType] = useState("");
  const [periodTypeCustom, setPeriodTypeCustom] = useState("");

  const [periodCount, setPeriodCount] = useState("");
  const [periods, setPeriods] = useState([]);

  const [avatarUrl, setAvatarUrl] = useState(null);

  const cityMatches = cityQuery.length
    ? CITY_DATA.filter((c) => c.city.toLowerCase().includes(cityQuery.toLowerCase()))
    : [];

  const universitiesForCity = CITY_DATA.find((c) => c.city === city)?.universities ?? [];

  const selectedDegree = DEGREES.find((d) => d.id === degree);
  const periodWord = PERIOD_TYPES.find((p) => p.id === periodType)?.word || periodTypeCustom;

  function generatePeriods() {
    const n = Math.min(20, Math.max(1, parseInt(periodCount || "0", 10)));
    if (!n) return;
    const word = periodType === "custom" ? periodTypeCustom : periodWord;
    const list = Array.from({ length: n }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      order: i + 1,
      label: `${i + 1} ${word || "период"}`,
    }));
    setPeriods(list);
  }

  function updatePeriodLabel(id, value) {
    setPeriods((prev) => prev.map((p) => (p.id === id ? { ...p, label: value } : p)));
  }

  function removePeriod(id) {
    setPeriods((prev) => prev.filter((p) => p.id !== id));
  }

  function addPeriod() {
    setPeriods((prev) => [
      ...prev,
      { id: `${Date.now()}`, order: prev.length + 1, label: `${prev.length + 1} ${periodWord || "период"}` },
    ]);
  }

  function handleAvatar(e) {
    const file = e.target.files?.[0];
    if (file) setAvatarUrl(URL.createObjectURL(file));
  }

  const canNext = (() => {
    switch (step) {
      case 0:
        return username.trim().length > 0;
      case 1:
        return city.trim().length > 0 && (university || (customUni && uniCustomText.trim().length > 0));
      case 2:
        return degree && (degree !== "other" || degreeCustom.trim().length > 0);
      case 3:
        return !!course;
      case 4:
        return periodType && (periodType !== "custom" || periodTypeCustom.trim().length > 0);
      case 5:
        return periods.length > 0;
      default:
        return true;
    }
  })();

  function next() {
    if (step === 6) {
      setDone(true);
      return;
    }
    setStep((s) => Math.min(6, s + 1));
  }
  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  const copy = STEP_COPY[step];

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 font-sans" style={{ background: paper }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,450;9..144,560&family=Space+Grotesk:wght@400;500;600&display=swap');
        .font-display { font-family: 'Fraunces', serif; }
        .font-sans { font-family: 'Space Grotesk', sans-serif; }
        .fade-in { animation: fadeIn 0.35s ease both; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div
        className="w-full max-w-4xl grid md:grid-cols-[0.85fr_1.15fr] rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 30px 60px -20px rgba(21,23,43,0.25)" }}
      >
        {/* Left panel */}
        <div className="relative p-8 md:p-10 flex flex-col justify-between min-h-[220px] md:min-h-[560px]" style={{ background: ink }}>
          <div className="flex items-center gap-2">
            <Mark />
            <span className="text-white font-sans text-sm tracking-wide">Cohorta</span>
          </div>

          {!done ? (
            <div key={step} className="fade-in mt-10 md:mt-0">
              <p className="font-display text-white text-2xl md:text-3xl leading-snug mb-3">{copy.title}</p>
              <p className="text-sm" style={{ color: "#B7BAC9" }}>{copy.subtitle}</p>
            </div>
          ) : (
            <div className="fade-in mt-10 md:mt-0">
              <p className="font-display text-white text-2xl md:text-3xl leading-snug mb-3">Готово</p>
              <p className="text-sm" style={{ color: "#B7BAC9" }}>Твоё учебное пространство настроено. Дальше — только конспекты и билеты.</p>
            </div>
          )}

          <div className="hidden md:flex items-center gap-1.5">
            {STEP_COPY.map((_, i) => (
              <span
                key={i}
                className="h-1 rounded-full"
                style={{
                  width: i === step && !done ? 26 : 14,
                  background: done || i < step ? accent : i === step ? accent : "rgba(255,255,255,0.18)",
                  transition: "all .25s ease",
                }}
              />
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div className="p-8 md:p-10 flex flex-col justify-between" style={{ background: "#FFFFFF" }}>
          {!done ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-8">
                  <span className="text-xs" style={{ color: muted }}>Шаг {step + 1} из 7</span>
                  <div className="flex md:hidden items-center gap-1">
                    {STEP_COPY.map((_, i) => (
                      <span key={i} className="h-1 w-4 rounded-full" style={{ background: i <= step ? accent : line }} />
                    ))}
                  </div>
                </div>

                <div key={step} className="fade-in">
                  {step === 0 && (
                    <div>
                      <label className="block text-sm mb-2" style={{ color: ink }}>Имя пользователя</label>
                      <input
                        autoFocus
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Например, dasha_konspekt"
                        className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                        style={{ border: `1px solid ${line}`, color: ink }}
                      />
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <label className="block text-sm mb-2" style={{ color: ink }}>Город</label>
                        <input
                          value={cityQuery || city}
                          onChange={(e) => {
                            setCityQuery(e.target.value);
                            setCity("");
                            setUniversity("");
                          }}
                          placeholder="Начни вводить город"
                          className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                          style={{ border: `1px solid ${line}`, color: ink }}
                        />
                        {cityMatches.length > 0 && !city && (
                          <div className="mt-2 rounded-xl overflow-hidden" style={{ border: `1px solid ${line}` }}>
                            {cityMatches.map((c) => (
                              <button
                                key={c.city}
                                onClick={() => {
                                  setCity(c.city);
                                  setCityQuery("");
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50"
                                style={{ color: ink }}
                              >
                                {c.city}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {city && !customUni && (
                        <div>
                          <label className="block text-sm mb-2" style={{ color: ink }}>Вуз</label>
                          <div className="grid gap-2">
                            {universitiesForCity.map((u) => (
                              <button
                                key={u}
                                onClick={() => setUniversity(u)}
                                className="text-left px-4 py-3 rounded-xl text-sm flex items-center justify-between"
                                style={{
                                  border: `1px solid ${university === u ? ink : line}`,
                                  background: university === u ? "#F6F7F1" : "white",
                                  color: ink,
                                }}
                              >
                                {u}
                                {university === u && <Check size={16} />}
                              </button>
                            ))}
                            <button
                              onClick={() => setCustomUni(true)}
                              className="text-left px-4 py-3 rounded-xl text-sm"
                              style={{ border: `1px dashed ${line}`, color: muted }}
                            >
                              Не нашёл свой вуз
                            </button>
                          </div>
                        </div>
                      )}

                      {customUni && (
                        <div>
                          <label className="block text-sm mb-2" style={{ color: ink }}>Название вуза</label>
                          <input
                            value={uniCustomText}
                            onChange={(e) => setUniCustomText(e.target.value)}
                            placeholder="Впиши название вручную"
                            className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                            style={{ border: `1px solid ${line}`, color: ink }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3">
                      <label className="block text-sm mb-1" style={{ color: ink }}>Уровень образования</label>
                      <div className="grid grid-cols-2 gap-2">
                        {DEGREES.map((d) => (
                          <button
                            key={d.id}
                            onClick={() => {
                              setDegree(d.id);
                              setCourse(null);
                            }}
                            className="px-4 py-3 rounded-xl text-sm text-left"
                            style={{
                              border: `1px solid ${degree === d.id ? ink : line}`,
                              background: degree === d.id ? "#F6F7F1" : "white",
                              color: ink,
                            }}
                          >
                            {d.label}
                          </button>
                        ))}
                      </div>
                      {degree === "other" && (
                        <input
                          value={degreeCustom}
                          onChange={(e) => setDegreeCustom(e.target.value)}
                          placeholder="Опиши свою форму обучения"
                          className="w-full px-4 py-3 rounded-xl text-sm outline-none mt-2"
                          style={{ border: `1px solid ${line}`, color: ink }}
                        />
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <label className="block text-sm mb-3" style={{ color: ink }}>Курс</label>
                      <div className="flex flex-wrap gap-2">
                        {(selectedDegree?.courses
                          ? Array.from({ length: selectedDegree.courses }, (_, i) => i + 1)
                          : [1, 2, 3, 4, 5]
                        ).map((n) => (
                          <button
                            key={n}
                            onClick={() => setCourse(n)}
                            className="w-11 h-11 rounded-full text-sm flex items-center justify-center"
                            style={{
                              border: `1px solid ${course === n ? ink : line}`,
                              background: course === n ? ink : "white",
                              color: course === n ? "white" : ink,
                            }}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-3">
                      <label className="block text-sm mb-1" style={{ color: ink }}>Тип периода обучения</label>
                      <div className="grid grid-cols-2 gap-2">
                        {PERIOD_TYPES.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setPeriodType(p.id)}
                            className="px-4 py-3 rounded-xl text-sm text-left"
                            style={{
                              border: `1px solid ${periodType === p.id ? ink : line}`,
                              background: periodType === p.id ? "#F6F7F1" : "white",
                              color: ink,
                            }}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                      {periodType === "custom" && (
                        <input
                          value={periodTypeCustom}
                          onChange={(e) => setPeriodTypeCustom(e.target.value)}
                          placeholder="Например: модуль"
                          className="w-full px-4 py-3 rounded-xl text-sm outline-none mt-2"
                          style={{ border: `1px solid ${line}`, color: ink }}
                        />
                      )}
                    </div>
                  )}

                  {step === 5 && (
                    <div>
                      <label className="block text-sm mb-2" style={{ color: ink }}>
                        Сколько всего {(periodWord || "период") + (periodWord ? "ов" : "ов")} за время учёбы?
                      </label>
                      <div className="flex gap-2 mb-4">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={periodCount}
                          onChange={(e) => setPeriodCount(e.target.value)}
                          placeholder="Например, 8"
                          className="flex-1 px-4 py-3 rounded-xl text-sm outline-none"
                          style={{ border: `1px solid ${line}`, color: ink }}
                        />
                        <button
                          onClick={generatePeriods}
                          className="px-4 py-3 rounded-xl text-sm whitespace-nowrap"
                          style={{ background: ink, color: "white" }}
                        >
                          Создать
                        </button>
                      </div>

                      {periods.length > 0 && (
                        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                          {periods.map((p) => (
                            <div
                              key={p.id}
                              className="flex items-center gap-2 px-3 py-2 rounded-xl"
                              style={{ border: `1px solid ${line}` }}
                            >
                              <Pencil size={14} color={muted} />
                              <input
                                value={p.label}
                                onChange={(e) => updatePeriodLabel(p.id, e.target.value)}
                                className="flex-1 text-sm outline-none bg-transparent"
                                style={{ color: ink }}
                              />
                              <button onClick={() => removePeriod(p.id)}>
                                <Trash2 size={15} color={muted} />
                              </button>
                            </div>
                          ))}
                          <button
                            onClick={addPeriod}
                            className="flex items-center gap-1.5 text-sm px-1 py-1.5"
                            style={{ color: muted }}
                          >
                            <Plus size={15} /> Добавить период
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {step === 6 && (
                    <div>
                      <label className="block text-sm mb-3" style={{ color: ink }}>Фото профиля</label>
                      <label
                        className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer py-10"
                        style={{ border: `1px dashed ${line}` }}
                      >
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="avatar" className="w-16 h-16 rounded-full object-cover" />
                        ) : (
                          <ImagePlus size={22} color={muted} />
                        )}
                        <span className="text-xs" style={{ color: muted }}>
                          {avatarUrl ? "Заменить фото" : "Загрузить фото"}
                        </span>
                        <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={back}
                  disabled={step === 0}
                  className="flex items-center gap-1.5 text-sm px-2 py-2"
                  style={{ color: step === 0 ? "#C7C9D2" : muted }}
                >
                  <ArrowLeft size={15} /> Назад
                </button>

                <div className="flex items-center gap-4">
                  {step === 6 && (
                    <button onClick={() => setDone(true)} className="text-sm" style={{ color: muted }}>
                      Пропустить
                    </button>
                  )}
                  <button
                    onClick={next}
                    disabled={!canNext}
                    className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm"
                    style={{
                      background: canNext ? ink : "#D8D9DE",
                      color: "white",
                      cursor: canNext ? "pointer" : "not-allowed",
                    }}
                  >
                    {step === 6 ? "Готово" : "Далее"} <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="fade-in flex flex-col items-center justify-center text-center h-full py-16">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mb-5"
                style={{ background: "#F6F7F1", border: `1px solid ${line}` }}
              >
                <Check size={22} color={ink} />
              </div>
              <p className="font-display text-xl mb-2" style={{ color: ink }}>Профиль настроен</p>
              <p className="text-sm max-w-xs" style={{ color: muted }}>
                {username || "Твой профиль"} готов начать учебный год в Cohorta.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
