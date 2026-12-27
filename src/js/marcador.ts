// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * marcador.ts — la página del marcador (bookmarklet) de la captura asistida (`src/assets/marcador.html`).
 *
 * El marcador lee el texto visible de la página oficial y se lo pasa a la app por una ventanita. No consulta nada
 * a la Registraduría ni a la API por su cuenta. Script plano (IIFE): la página es estática y no arranca la app.
 */
(function () {
  const target = 'https://jeff-aporta.github.io/front-peon/captura.html';
  // OJO: quien ESCUCHA la petición es esta página (la oficial), no la ventanita: la ventanita pide y esta
  // página contesta. Y se repite el saludo con "listo" porque la ventanita puede abrirse antes de que el
  // marcador deje puesto su oyente.
  const code = [
    "javascript:(function(){var t=document.body?(document.body.innerText||document.body.textContent||''):'';",
    `var w=window.open('${target}','peon_captura','width=560,height=720');`,
    "if(!w){alert('Permite las ventanas emergentes para este sitio y vuelve a pulsar el marcador.');return;}",
    'var n=0,t1=setInterval(function(){if(n++>40){clearInterval(t1);return;}',
    "try{w.postMessage({tipo:'peon:censo:listo'},'*');}catch(e){}},300);",
    "window.addEventListener('message',function(ev){if(!ev.data||ev.data.tipo!=='peon:censo:pedir')return;",
    "clearInterval(t1);w.postMessage({tipo:'peon:censo',texto:t},'*');});})()",
  ].join('');
  const field = document.getElementById('cod') as HTMLTextAreaElement;
  const copy = document.getElementById('copiar') as HTMLButtonElement;
  field.value = code;
  copy.addEventListener('click', () => {
    field.select();
    if (!navigator.clipboard) {
      document.execCommand('copy');
      return;
    }
    navigator.clipboard.writeText(field.value).then(
      () => {
        copy.textContent = '¡Copiado!';
      },
      () => {
        copy.textContent = 'Selecciona y copia con Ctrl+C';
      },
    );
  });
})();
