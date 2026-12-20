const examples = [
  {
    title: 'Создать резюме',
    messages: [
      'Хочу на стажировку в UX/UI. Из опыта только учебный проект.',
      'Что ты делала в проекте сама?',
      'Провела пять интервью и собрала в Figma прототип записи к врачу.',
      'В «Мою карту» можно добавить два навыка — интервью с пользователями и прототипирование. А в резюме покажем, как ты их применила.',
    ],
  },
  {
    title: 'Создать портфолио',
    messages: [
      'Как показать в портфолио, что я улучшила запись к врачу?',
      'На каком шаге люди путались? Что ты изменила?',
      'Свободные даты были видны только после выбора врача. Я вынесла их в список врачей.',
      'Поставь рядом два экрана. Под первым подпиши «Чтобы узнать дату, нужно открыть профиль». Под вторым — «Ближайшая дата видна сразу».',
    ],
  },
  {
    title: 'Продолжить работу',
    messages: [
      'Вернёмся к кейсу про запись к врачу. Я проверила новый экран.',
      'Мы остановились на сравнении двух экранов. Как прошло тестирование?',
      'Четверо из пяти нашли ближайшую дату без подсказок. Пятый не заметил её.',
      'Добавим в кейс результат теста. 4 из 5 участников нашли дату без подсказок. Как думаешь, что поможет сделать дату заметнее?',
    ],
  },
];

export default function ChatExamples({ sectionRef, example: { active, replay }, setExample }) {
  return (
    <section ref={sectionRef} id="chat-examples" tabIndex={-1} className="chat-examples" data-folder={active + 1} aria-labelledby="examples-title">
      <div>
        <h2 id="examples-title">Диалог с<br/>AI-наставником</h2>
        <div className="example-choices" role="group" aria-label="Примеры диалогов">
          {examples.map(({ title }, index) => (
            <button key={title} data-folder={index + 1} type="button" aria-pressed={active === index}
              aria-controls="example-dialog"
              onPointerMove={event => {
                if (active !== index && event.pointerType === 'mouse' && window.matchMedia('(min-width: 801px) and (hover: hover)').matches) {
                  setExample(prev => ({ active: index, replay: prev.replay + 1 }));
                }
              }}
              onClick={() => setExample(prev => ({ active: index, replay: prev.replay + 1 }))}>
              <svg aria-hidden="true" viewBox="0 0 36 29" width="36" height="29">
                <path fill="currentColor" d="M1 5Q1 1 5 1H14L18 5H31Q35 5 35 9V24Q35 28 31 28H5Q1 28 1 24Z"/>
                <path fill="#fffff0" d="M4 8H32V20H4Z"/>
                <rect y="10" width="36" height="18" rx="4" fill="currentColor"/>
              </svg>
              {title}<span aria-hidden="true">→</span>
            </button>
          ))}
        </div>
      </div>
      <div id="example-dialog" aria-live="polite" aria-atomic="true">
        <div className="example-label">Пример диалога <span>0{active + 1} / 03</span></div>
        {examples.map(({ title, messages }, scenario) => (
          <div className="example-thread" key={title} aria-hidden={active !== scenario}>
            {messages.map((message, index) => (
              <div className={index % 2 ? 'example-reply' : 'example-question'} key={`${active === scenario ? replay : 0}-${index}`}
                style={replay ? { animationDelay: `${index * 280}ms` } : undefined}
                data-animate={active === scenario && replay > 0}>
                <strong>{index % 2 ? 'AI-наставник' : 'Ты'}</strong>
                {message}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
