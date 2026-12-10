// Lists every question with its answer and explanation.
(function () {
  const { math, figure } = window.CalcRender;
  const list = document.getElementById('list');

  const add = (parent, tag, text, className) => {
    const node = parent.appendChild(document.createElement(tag));
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };

  for (const subtopic of window.SUBTOPICS) {
    const questions = window.QUESTIONS.filter((q) => q.subtopic === subtopic.id).sort((a, b) => a.level - b.level);
    if (!questions.length) continue;

    add(list, 'h2', `Unit ${subtopic.unit}: ${subtopic.name} (${questions.length})`);
    for (const question of questions) {
      const item = add(list, 'article', undefined, 'review-item');
      add(item, 'h3', `Level ${question.level}, id ${question.id}`);
      if (question.figure) item.appendChild(figure(question.figure));
      add(item, 'div', question.stem, 'stem');
      const choices = add(item, 'ol');
      choices.type = 'A';
      add(choices, 'li', `${question.correct}  (correct)`, 'correct');
      for (const wrong of question.wrong) add(choices, 'li', wrong);
      add(item, 'p', question.explanation);
      const report = add(item, 'a', 'Report a problem with this question', 'link report');
      const subject = encodeURIComponent(`Calc Streak question ${question.id} (v${window.APP_VERSION})`);
      report.href = `mailto:efeaybay99@gmail.com?subject=${subject}`;
    }
  }

  document.getElementById('summary').textContent = `${window.QUESTIONS.length} questions.`;
  math(list);
})();
