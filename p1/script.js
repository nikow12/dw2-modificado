$(function () {
  const textPool = [
    'La creatividad aparece cuando la curiosidad encuentra un poco de paciencia.',
    'Cada pequeño intento construye una habilidad que ayer todavía no tenías.',
    'Las ideas claras nacen cuando aprendemos a mirar con calma.',
    'Un buen libro puede abrir ventanas hacia lugares que nunca imaginaste.',
    'La música convierte los momentos sencillos en recuerdos especiales.',
    'Caminar sin prisa ayuda a descubrir detalles que suelen pasar inadvertidos.',
    'La práctica constante transforma los retos difíciles en pasos familiares.',
    'Cuidar las plantas enseña a respetar los tiempos de la naturaleza.',
    'Una conversación honesta puede cambiar por completo el día de alguien.',
    'El viento movía las hojas mientras el sol bajaba detrás de las montañas.',
    'Aprender algo nuevo cada día mantiene despierta nuestra imaginación.',
    'Prepara una taza de té y disfruta un momento tranquilo en casa.',
    'Los pequeños avances también cuentan cuando trabajas por una meta grande.',
    'La paciencia y la curiosidad hacen buen equipo para resolver problemas.',
    'Algunas tardes parecen hechas para salir a explorar el vecindario.'
  ];
  const recordsKey = 'typingChallengeRecords';
  let target = '';
  let started = false;
  let finished = false;
  let time = 60;
  let timer = null;

  function getRecords() {
    try {
      const value = JSON.parse(localStorage.getItem(recordsKey) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function renderRecords() {
    const records = getRecords().sort((a, b) => b.wpm - a.wpm).slice(0, 3);
    $('#records-list').empty();
    $('#empty-records').toggle(records.length === 0);
    records.forEach((record, index) => {
      const date = new Date(record.date);
      const dateText = Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('es', { day: '2-digit', month: 'short' });
      $('#records-list').append(`<li class="record-row"><span class="rank">${index + 1}</span><span class="record-date">${dateText}</span><span class="record-accuracy">${record.accuracy}% precisión</span><strong>${record.wpm} <small>WPM</small></strong></li>`);
    });
  }

  function chooseText() {
    let next = textPool[Math.floor(Math.random() * textPool.length)];
    if (textPool.length > 1 && next === target) return chooseText();
    return next;
  }

  function renderQuote(value = '') {
    const typed = [...value];
    const html = target.split(' ').map((word, wordIndex, words) => {
      const start = words.slice(0, wordIndex).join(' ').length + (wordIndex ? 1 : 0);
      const letters = [...word].map((char, charIndex) => {
        const index = start + charIndex;
        let className = '';
        if (index < typed.length) className = typed[index] === char ? 'done' : 'wrong';
        else if (index === typed.length) className = 'current';
        return `<span class="${className}">${char}</span>`;
      }).join('');
      return `<span class="word">${letters}</span>`;
    }).join('<span class="word-space"> </span>');
    $('#quote').html(html);
  }

  function startRound() {
    clearInterval(timer);
    timer = null;
    target = chooseText();
    started = false;
    finished = false;
    time = 60;
    $('#typing').val('').prop('disabled', false);
    $('#countdown').text('60s');
    $('#wpm').text('0');
    $('#accuracy').text('100%');
    $('#bar').css('width', '0');
    $('#status').text('Empieza a escribir para iniciar');
    renderQuote();
  }

  function tick() {
    time--;
    $('#countdown').text(`${time}s`);
    updateStats();
    if (time <= 0) finishRound();
  }

  function updateStats() {
    const value = $('#typing').val();
    const targetChars = [...target];
    const typedChars = [...value];
    let correct = 0;
    typedChars.forEach((char, index) => {
      if (char === targetChars[index]) correct++;
    });

    const elapsed = Math.max(1, 60 - time);
    const wpm = Math.round((correct / 5) * (60 / elapsed));
    const accuracy = typedChars.length ? Math.round((correct / typedChars.length) * 100) : 100;
    $('#wpm').text(wpm);
    $('#accuracy').text(`${accuracy}%`);
    $('#bar').css('width', `${Math.min(100, (value.length / target.length) * 100)}%`);
    renderQuote(value);

    if (value === target) finishRound();
  }

  function finishRound() {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    timer = null;
    $('#typing').prop('disabled', true);
    const value = $('#typing').val();
    const expected = [...target];
    const typed = [...value];
    const correct = typed.reduce((count, char, index) => count + (char === expected[index] ? 1 : 0), 0);
    const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 0;
    const wpm = Number($('#wpm').text());
    const records = getRecords();
    records.push({ wpm, accuracy, date: new Date().toISOString() });
    records.sort((a, b) => b.wpm - a.wpm);
    try {
      localStorage.setItem(recordsKey, JSON.stringify(records.slice(0, 3)));
    } catch (error) {
      console.warn('No se pudieron guardar los records localmente.', error);
    }
    renderRecords();
    $('#status').text(time === 0 ? 'Tiempo terminado · record guardado' : '¡Frase completada! · record guardado');
  }

  $('#typing').on('input', function () {
    if (finished) return;
    if (!started) {
      started = true;
      timer = setInterval(tick, 1000);
      $('#status').text('Ronda en curso');
    }
    updateStats();
  });

  $('#reset').on('click', startRound);
  $('#theme').on('click', function () {
    $('body').toggleClass('dark');
    $(this).text($('body').hasClass('dark') ? '◑ MODO CLARO' : '◐ MODO OSCURO');
  });
  $('#clear-records').on('click', function () {
    localStorage.removeItem(recordsKey);
    renderRecords();
  });

  renderRecords();
  startRound();
});
