(function () {
  const { math, figure } = window.CalcRender;
  const list = document.getElementById('list');

  const add = (parent, tag, text) => {
    const node = parent.appendChild(document.createElement(tag));
    if (text !== undefined) node.textContent = text;
    return node;
  };

  for (const subtopic of window.SUBTOPICS) {
    const questions = window.QUESTIONS.filter((q) => q.subtopic === subtopic.id).sort((a, b) => a.level - b.level);
    if (!questions.length) continue;

    add(list, 'h2', `Unit ${subtopic.unit}: ${subtopic.name} (${questions.length})`);
    for (const question of questions) {
      const item = add(list, 'article');
      item.className = 'review-item';
      add(item, 'h3', `Level ${question.level}, id ${question.id}`);
      if (question.figure) item.appendChild(figure(question.figure));
      add(item, 'div', question.stem).className = 'stem';
      const choices = add(item, 'ol');
      choices.type = 'A';
      add(choices, 'li', `${question.correct}  ✓`).className = 'correct';
      for (const wrong of question.wrong) add(choices, 'li', wrong);
      add(item, 'p', question.explanation);
    }
  }

  document.getElementById('summary').textContent =
    `${window.QUESTIONS.length} questions.`;
  math(list);
})();
