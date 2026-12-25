// To receive replies, paste a form endpoint here (for example from Formspree).
const RSVP_ENDPOINT = '';

const $ = id => document.getElementById(id);

// Reveal sections while scrolling
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); observer.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function setError(field, message) {
  $(field + 'Error').textContent = message;
  $(field).setAttribute('aria-invalid', Boolean(message));
  return !message;
}

function validate(name, guests) {
  const nameOk = setError('name', name.length < 2 ? 'من فضلك اكتب اسمك.' : '');
  const guestsOk = setError('guests', Number.isInteger(guests) && guests >= 1 && guests <= 10 ? '' : 'اختر عدداً من 1 إلى 10.');
  return nameOk && guestsOk;
}

$('form').addEventListener('submit', async event => {
  event.preventDefault();
  const name = $('name').value.trim();
  const guests = Number($('guests').value);
  if (!validate(name, guests)) return;

  const button = event.target.querySelector('button');
  button.disabled = true;
  try {
    if (RSVP_ENDPOINT) {
      const response = await fetch(RSVP_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, guests })
      });
      if (!response.ok) throw new Error('Request failed');
    }
    $('thanksText').textContent = RSVP_ENDPOINT
      ? `${name}، تم تأكيد حضورك. عدد الأشخاص: ${guests}. في انتظاركم!`
      : `${name}، من فضلك أرسل صورة من هذه الرسالة لمن دعاك لتأكيد الحضور. عدد الأشخاص: ${guests}.`;
    event.target.hidden = true;
    $('thanks').hidden = false;
    $('thanks').focus();
  } catch {
    setError('guests', 'تعذّر إرسال ردك، حاول مرة أخرى.');
  } finally {
    button.disabled = false;
  }
});

$('again').addEventListener('click', () => { $('thanks').hidden = true; $('form').hidden = false; });